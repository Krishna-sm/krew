import { chmod, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { parseArgs } from "node:util"

import { z } from "zod"

import {
  ENV_FILES,
  keysFor,
  parseEnvFile,
  reportKeys,
  withMissing,
  type Target,
} from "../deploy-env"
import { shell } from "../shell"
import { lookupVercelIds } from "../vercel-lookup"

const { values } = parseArgs({
  options: { target: { type: "string" }, check: { type: "boolean" } },
})
const target: Target = z.enum(["production", "preview"]).parse(values.target)
const root = await shell.capture(["git", "rev-parse", "--show-toplevel"])
const file = join(root, ENV_FILES[target])
let contents = await readFile(file, "utf8").catch(() => "")

const variableSchema = z.array(
  z.object({ name: z.string(), value: z.string() })
)
const githubVariables = async (env?: Target) =>
  variableSchema.parse(
    JSON.parse(
      await shell.capture([
        "gh",
        "variable",
        "list",
        ...(env ? ["--env", env] : []),
        "--json",
        "name,value",
      ])
    )
  )

if (!values.check) {
  const wanted = new Set(
    keysFor(target)
      .filter((key) => key.source.kind === "github-variable")
      .map((key) => key.name)
  )
  const pulled = new Map<string, string>()
  for (const { name, value } of [
    ...(await githubVariables()),
    ...(await githubVariables(target)),
  ])
    if (wanted.has(name)) pulled.set(name, value)

  const token = parseEnvFile(contents).get("VERCEL_TOKEN")
  if (token)
    for (const entry of await lookupVercelIds(token)) pulled.set(...entry)

  contents = withMissing(contents, pulled)
  await writeFile(file, contents, { mode: 0o600 })
  await chmod(file, 0o600)
}

const report = reportKeys(target, parseEnvFile(contents))
console.log(`${ENV_FILES[target]} (${target})`)
for (const { key, present } of report) {
  const mark = present ? "ok     " : key.optional ? "skip   " : "MISSING"
  const hint = present
    ? ""
    : key.source.kind === "manual"
      ? `  <- ${key.source.where}`
      : key.source.kind === "vercel-lookup"
        ? "  <- filled by env:pull once VERCEL_TOKEN is set"
        : "  <- not set as a GitHub variable; add it by hand"
  console.log(`  ${mark} ${key.name}${hint}`)
}
const missing = report.filter(({ key, present }) => !present && !key.optional)
if (missing.length) {
  console.log(
    `\n${missing.length} required key(s) missing. Add them to ${ENV_FILES[target]}.`
  )
  process.exit(1)
}

import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createInterface } from "node:readline/promises"
import { parseArgs } from "node:util"

import { z } from "zod"

import { ENV_FILES, missingRequired, parseEnvFile } from "../deploy-env"
import {
  APPS,
  cleanupPreviews,
  deployBlockers,
  DEPLOYERS,
  type App,
  type DeployDeps,
} from "../deploy-plan"
import { readStamps, STAMP_FILE } from "../push-gate"
import { shell } from "../shell"
import { smoke, waitForCors } from "../smoke"
import { parseDeployTarget } from "../vercel"

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { prod: { type: "boolean" }, pr: { type: "string" } },
})
const command = z.enum([...APPS, "all", "cleanup"]).parse(positionals[0])
const target = parseDeployTarget([
  ...(values.prod ? ["--prod"] : []),
  ...(values.pr ? ["--pr", values.pr] : []),
])
if (command === "cleanup" && "prod" in target)
  throw new Error("deploy: cleanup removes previews; pass --pr <number>")

const git = (...args: string[]) => shell.capture(["git", ...args])
const root = await git("rev-parse", "--show-toplevel")
process.chdir(root)

const envFile = ENV_FILES["prod" in target ? "production" : "preview"]
const env = parseEnvFile(await readFile(envFile, "utf8").catch(() => ""))
const missing = missingRequired(
  "prod" in target ? "production" : "preview",
  env
)
if (missing.length) {
  console.error(
    `deploy: ${envFile} is missing ${missing.join(", ")}. Run \`bun run env:pull -- --target ${"prod" in target ? "production" : "preview"}\` and fill in what it lists.`
  )
  process.exit(1)
}

const head = await git("rev-parse", "HEAD")

if (command !== "cleanup") {
  if ("prod" in target) await git("fetch", "origin", "main")
  const stamps = readStamps(
    await readFile(
      join(
        await git("rev-parse", "--path-format=absolute", "--git-common-dir"),
        STAMP_FILE
      ),
      "utf8"
    ).catch(() => "")
  )
  const blockers = deployBlockers(target, {
    branch: await git("branch", "--show-current"),
    clean: (await git("status", "--porcelain")) === "",
    head,
    originMain: "prod" in target ? await git("rev-parse", "origin/main") : head,
    verified: stamps.has(await git("rev-parse", "HEAD^{tree}")),
  })
  if (blockers.length) {
    console.error(`deploy: not deploying:\n  - ${blockers.join("\n  - ")}`)
    process.exit(1)
  }
  if ("prod" in target) {
    const apps = command === "all" ? APPS.join(", ") : command
    const answer = await createInterface({
      input: process.stdin,
      output: process.stdout,
    }).question(
      `Deploy ${apps} at ${head.slice(0, 12)} to PRODUCTION${command === "api" || command === "all" ? ", running the production database migrations" : ""}? Type "deploy production": `
    )
    if (answer.trim() !== "deploy production") {
      console.error("deploy: cancelled")
      process.exit(1)
    }
  }
}

const deps: DeployDeps = {
  shell,
  env,
  sha: head,
  smoke: (bases, paths) => smoke(bases, paths),
  waitForCors: (apiUrl, origin) => waitForCors(apiUrl, origin),
  async openNeonBranch(name, neonEnv) {
    const dir = await mkdtemp(join(tmpdir(), "krew-neon-"))
    const file = join(dir, "env")
    try {
      await shell.run(
        [
          "bun",
          "apps/api/scripts/neon-preview-branch.ts",
          "open",
          name,
          "--env-out",
          file,
        ],
        { env: neonEnv }
      )
      const urls = parseEnvFile(await readFile(file, "utf8"))
      return {
        pooled: z.string().min(1).parse(urls.get("DATABASE_URL")),
        direct: z.string().min(1).parse(urls.get("DATABASE_MIGRATION_URL")),
      }
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  },
  async upsertPrComment(pr, marker, body) {
    const repo = await shell.capture([
      "gh",
      "repo",
      "view",
      "--json",
      "nameWithOwner",
      "-q",
      ".nameWithOwner",
    ])
    const ids = await shell.capture([
      "gh",
      "api",
      "--paginate",
      `repos/${repo}/issues/${pr}/comments`,
      "--jq",
      `.[] | select(.body | startswith("${marker}")) | .id`,
    ])
    const id = ids.split("\n").find(Boolean)
    const text = `${marker}\n${body}`
    await shell.capture(
      id
        ? [
            "gh",
            "api",
            "--method",
            "PATCH",
            `repos/${repo}/issues/comments/${id}`,
            "-f",
            `body=${text}`,
          ]
        : [
            "gh",
            "api",
            "--method",
            "POST",
            `repos/${repo}/issues/${pr}/comments`,
            "-f",
            `body=${text}`,
          ]
    )
  },
  log: (line) => console.log(`deploy: ${line}`),
}

try {
  if (command === "cleanup") {
    if ("pr" in target) await cleanupPreviews(deps, target.pr)
  } else {
    const apps: App[] = command === "all" ? APPS : [command]
    for (const app of apps)
      console.log(
        `deploy: ${app} live at ${await DEPLOYERS[app](deps, target)}`
      )
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}

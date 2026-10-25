import { mkdir, rm } from "node:fs/promises"
import { isBuiltin } from "node:module"
import { join } from "node:path"

const root = join(import.meta.dir, "..")
const output = join(root, ".vercel/output")
const fn = join(output, "functions/api.func")

const result = await Bun.build({
  entrypoints: [join(root, "src/vercel.ts")],
  target: "node",
  format: "esm",
})
if (!result.success) throw new AggregateError(result.logs, "api bundle failed")

const [bundle, ...extra] = result.outputs
if (!bundle || extra.length > 0)
  throw new Error(`api bundle must be one file, got ${result.outputs.length}`)

const code = await bundle.text()
const specifiers = new Set([
  ...new Bun.Transpiler({ loader: "js" })
    .scanImports(code)
    .map((entry) => entry.path),
  ...[...code.matchAll(/__require\("([^"]+)"\)/g)].map((match) => match[1]),
])
const external = [...specifiers].filter(
  (specifier) => specifier !== undefined && !isBuiltin(specifier)
)
if (external.length > 0)
  throw new Error(
    `api bundle imports non-builtin modules: ${external.join(", ")}`
  )

await rm(output, { recursive: true, force: true })
await mkdir(fn, { recursive: true })
await Bun.write(join(fn, "index.mjs"), code)
await Bun.write(
  join(fn, ".vc-config.json"),
  JSON.stringify({
    runtime: "nodejs24.x",
    handler: "index.mjs",
    launcherType: "Nodejs",
    shouldAddHelpers: false,
  })
)
await Bun.write(
  join(output, "config.json"),
  JSON.stringify({ version: 3, routes: [{ src: "/(.*)", dest: "/api" }] })
)

console.log(
  `wrote ${output} (${(code.length / 1024 / 1024).toFixed(1)} MB, ${specifiers.size} node builtins)`
)

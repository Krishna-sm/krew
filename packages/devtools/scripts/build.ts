import fs from "node:fs"
import path from "node:path"

const entrypoint = path.resolve(__dirname, "../src/ts-plugin/index.ts")
const outdir = path.resolve(__dirname, "../dist")
const outfile = path.resolve(outdir, "ts-plugin.cjs")

const result = await Bun.build({
  entrypoints: [entrypoint],
  target: "node",
  format: "cjs",
  external: ["typescript"],
  outdir,
  naming: "ts-plugin.cjs",
})

if (!result.success) {
  console.error("Build failed:", result.logs)
  process.exit(1)
}

let code = fs.readFileSync(outfile, "utf8")

// TSServer requires require('@krew/devtools/ts-plugin') to return the factory function directly:
//   if (typeof pluginModuleFactory !== "function") { ... skipped ... }
// Bun's CJS module bundler exports an object with { default: fn, init: fn }.
// We patch the bundle so that module.exports is the factory function itself,
// while preserving .default and .init properties for universal compatibility.
const exportPatch = `
if (typeof exports_ts_plugin !== "undefined" && exports_ts_plugin.default) {
  module.exports = exports_ts_plugin.default;
  module.exports.default = exports_ts_plugin.default;
  module.exports.init = exports_ts_plugin.default;
}
`

fs.writeFileSync(outfile, code + "\n" + exportPatch)
console.log(
  "Successfully built dist/ts-plugin.cjs with TSServer-compatible factory export."
)

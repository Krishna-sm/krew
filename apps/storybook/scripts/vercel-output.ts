import { cp, rm, stat, writeFile } from "node:fs/promises"
import { join } from "node:path"

export const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable"

// Only /assets/ is content-hashed. sb-manager/, sb-addons/ and the root files
// keep their names across builds, so they get Vercel's must-revalidate default.
// The header sits in the `hit` phase so a missing asset's 404 is not cached for
// a year. No route handles a miss, so an unknown path is a 404, not the shell.
// https://vercel.com/docs/build-output-api/v3/configuration#routes
export const OUTPUT_CONFIG = {
  version: 3,
  routes: [
    { handle: "filesystem" },
    { handle: "hit" },
    {
      src: "^/assets/(.*)$",
      headers: { "cache-control": IMMUTABLE_CACHE_CONTROL },
      continue: true,
    },
  ],
}

export async function writeVercelOutput(root: string) {
  const site = join(root, "storybook-static")
  const output = join(root, ".vercel/output")
  if (!(await stat(join(site, "iframe.html")).catch(() => null)))
    throw new Error(`vercel-output: ${site} has no iframe.html, run the build`)

  await rm(output, { recursive: true, force: true })
  await cp(site, join(output, "static"), { recursive: true })
  await writeFile(join(output, "config.json"), JSON.stringify(OUTPUT_CONFIG))
  return output
}

if (import.meta.main) {
  const output = await writeVercelOutput(join(import.meta.dirname, ".."))
  console.log(`wrote ${output}`)
}

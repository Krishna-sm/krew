import { spawn } from "node:child_process"
import { readdir } from "node:fs/promises"
import { join } from "node:path"

const isFix = process.argv.includes("--fix")
const root = process.cwd()
const cssPath = join(root, "packages/ui/src/styles/globals.css")

const IGNORED_DIRS = new Set([
  "node_modules",
  "dist",
  ".next",
  ".expo",
  ".turbo",
  "coverage",
  "storybook-static",
  "android",
  "ios",
])

async function getSourceFiles(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    const files: string[] = []
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) {
          continue
        }
        files.push(...(await getSourceFiles(fullPath)))
      } else if (/\.(tsx|jsx)$/.test(entry.name)) {
        files.push(fullPath)
      }
    }
    return files
  } catch {
    return []
  }
}

async function main() {
  // Canonical Tailwind v4 checks apply strictly to the web scope.
  // apps/mobile and packages/ui-native use Tailwind v3 and NativeWind v4.
  const webAppDir = join(root, "apps/web")
  const webUiDir = join(root, "packages/ui")

  const files = [
    ...(await getSourceFiles(webAppDir)),
    ...(await getSourceFiles(webUiDir)),
  ]

  if (files.length === 0) {
    console.log("No JSX/TSX files found for canonical class check.")
    process.exit(0)
  }

  const args = [
    "tailwind-suggest-canonical-classes",
    ...files,
    "--css",
    cssPath,
  ]
  if (!isFix) {
    args.push("--check")
  }

  const child = spawn("bunx", args, {
    stdio: "inherit",
    cwd: root,
  })

  child.on("close", (code) => {
    if (code !== 0) {
      if (!isFix) {
        console.error(
          "\n❌ Non-canonical Tailwind classes found. Run `bun run fix:canonical` to fix."
        )
      }
      process.exit(code ?? 1)
    } else {
      console.log(
        isFix
          ? "✔ Canonical Tailwind classes normalized."
          : "✔ Canonical check passed: all Tailwind classes follow design system tokens."
      )
    }
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

import fs from "node:fs"
import path from "node:path"

export const COMPONENTS_DOC = "docs/components.md"
export const COMPONENT_DIRS = [
  "packages/ui/src/components",
  "packages/ui-native/src/components",
]

const isComponentFile = (file: string) =>
  file.endsWith(".tsx") &&
  !file.endsWith(".test.tsx") &&
  !file.endsWith(".stories.tsx")

export function checkComponentsDoc(rootDir: string = process.cwd()): {
  success: boolean
  errors: string[]
} {
  const docPath = path.join(rootDir, COMPONENTS_DOC)
  if (!fs.existsSync(docPath)) {
    return { success: false, errors: [`${COMPONENTS_DOC} does not exist`] }
  }
  const doc = fs.readFileSync(docPath, "utf8")

  const errors = COMPONENT_DIRS.flatMap((dir) =>
    fs
      .readdirSync(path.join(rootDir, dir))
      .filter(isComponentFile)
      .map((file) => `${dir}/${file}`)
  )
    .filter((file) => !doc.includes(`**Source:** [\`${file}\`]`))
    .map((file) => `${file} has no **Source:** line in ${COMPONENTS_DOC}`)

  return { success: errors.length === 0, errors }
}

if (import.meta.main) {
  const result = checkComponentsDoc()
  if (!result.success) {
    console.error(
      `\n❌ Components doc check failed with ${result.errors.length} error(s):\n`
    )
    for (const err of result.errors) {
      console.error(`  • ${err}`)
    }
    console.error(
      `\nTo fix: add a section for each component to ${COMPONENTS_DOC}, with a line like **Source:** [\`packages/ui/src/components/button.tsx\`](../packages/ui/src/components/button.tsx).\n`
    )
    process.exit(1)
  } else {
    console.log(
      `✔ Components doc check passed: every component has a section in ${COMPONENTS_DOC}.`
    )
    process.exit(0)
  }
}

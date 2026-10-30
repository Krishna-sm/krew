import fs from "node:fs"
import path from "node:path"

export const COMPONENTS_DOC = "docs/components.md"
// One folder per component or hook, holding <name>.tsx (or .ts), its story,
// docs page and test.
export const COLOCATED_DIRS = [
  "packages/ui/src/components",
  "packages/ui/src/hooks",
]
// One file per component, with stories elsewhere.
export const FLAT_DIRS = ["packages/ui-native/src/components"]
export const COMPONENT_DIRS = [...COLOCATED_DIRS, ...FLAT_DIRS]

const isComponentFile = (file: string) =>
  file.endsWith(".tsx") &&
  !file.endsWith(".test.tsx") &&
  !file.endsWith(".stories.tsx")

const readDir = (dir: string) => (fs.existsSync(dir) ? fs.readdirSync(dir) : [])

function checkColocated(rootDir: string, dir: string) {
  const sources: string[] = []
  const errors: string[] = []
  for (const name of readDir(path.join(rootDir, dir))) {
    const folder = path.join(rootDir, dir, name)
    if (!fs.statSync(folder).isDirectory()) continue
    const has = (file: string) => fs.existsSync(path.join(folder, file))
    const source = [`${name}.tsx`, `${name}.ts`].find(has)
    if (!source) {
      errors.push(`${dir}/${name}/ has no ${name}.tsx or ${name}.ts`)
      continue
    }
    sources.push(`${dir}/${name}/${source}`)
    const required = [
      `${name}.stories.tsx`,
      `${name}.mdx`,
      [`${name}.test.tsx`, `${name}.test.ts`],
    ]
    for (const file of required) {
      const options = Array.isArray(file) ? file : [file]
      if (!options.some(has)) {
        errors.push(`${dir}/${name}/ is missing ${options.join(" or ")}`)
      }
    }
  }
  return { sources, errors }
}

export function checkComponentsDoc(rootDir: string = process.cwd()): {
  success: boolean
  errors: string[]
} {
  const docPath = path.join(rootDir, COMPONENTS_DOC)
  if (!fs.existsSync(docPath)) {
    return { success: false, errors: [`${COMPONENTS_DOC} does not exist`] }
  }
  const doc = fs.readFileSync(docPath, "utf8")

  const colocated = COLOCATED_DIRS.map((dir) => checkColocated(rootDir, dir))
  const flatSources = FLAT_DIRS.flatMap((dir) =>
    readDir(path.join(rootDir, dir))
      .filter(isComponentFile)
      .map((file) => `${dir}/${file}`)
  )

  const errors = [
    ...colocated.flatMap((c) => c.errors),
    ...[...colocated.flatMap((c) => c.sources), ...flatSources]
      .filter((file) => !doc.includes(`**Source:** [\`${file}\`]`))
      .map((file) => `${file} has no **Source:** line in ${COMPONENTS_DOC}`),
  ]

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
      `\nTo fix: give each folder under ${COLOCATED_DIRS.join(" and ")} its <name>.stories.tsx, <name>.mdx and <name>.test.tsx, and add a section for it to ${COMPONENTS_DOC} with a line like **Source:** [\`packages/ui/src/components/button/button.tsx\`](../packages/ui/src/components/button/button.tsx).\n`
    )
    process.exit(1)
  } else {
    console.log(
      `✔ Components doc check passed: every component and hook has its story, docs page, test and a section in ${COMPONENTS_DOC}.`
    )
    process.exit(0)
  }
}

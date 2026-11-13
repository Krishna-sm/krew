import { afterEach, beforeEach, describe, expect, it } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import {
  checkComponentsDoc,
  COMPONENTS_DOC,
  FLAT_DIRS,
} from "./check-components-doc"

const source = (file: string) => `**Source:** [\`${file}\`](../${file})`

const UI_BUTTON = "packages/ui/src/components/button/button.tsx"
const UI_HOOK = "packages/ui/src/hooks/use-field/use-field.ts"
const SOURCES = [
  UI_BUTTON,
  UI_HOOK,
  ...FLAT_DIRS.map((dir) => `${dir}/button.tsx`),
]

describe("checkComponentsDoc", () => {
  let tmpDir: string

  const write = (file: string, content = "") => {
    fs.mkdirSync(path.dirname(path.join(tmpDir, file)), { recursive: true })
    fs.writeFileSync(path.join(tmpDir, file), content)
  }
  const writeColocated = (dir: string, name: string, ext = "tsx") => {
    write(`${dir}/${name}/${name}.${ext}`)
    write(`${dir}/${name}/${name}.test.${ext}`)
    write(`${dir}/${name}/${name}.stories.tsx`)
    write(`${dir}/${name}/${name}.mdx`)
    write(`${dir}/${name}/index.ts`)
  }

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "components-doc-test-"))
    writeColocated("packages/ui/src/components", "button")
    writeColocated("packages/ui/src/hooks", "use-field", "ts")
    for (const dir of FLAT_DIRS) {
      write(`${dir}/button.tsx`)
      write(`${dir}/button.test.tsx`)
      write(`${dir}/button.stories.tsx`)
    }
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it("passes when every component and hook has its files and a Source line", () => {
    write(COMPONENTS_DOC, SOURCES.map(source).join("\n"))

    expect(checkComponentsDoc(tmpDir)).toEqual({ success: true, errors: [] })
  })

  it("fails for a new component without a section, ignoring tests and stories", () => {
    write(COMPONENTS_DOC, SOURCES.map(source).join("\n"))
    writeColocated("packages/ui/src/components", "foo")
    write(`${FLAT_DIRS[0]}/foo.tsx`)

    expect(checkComponentsDoc(tmpDir)).toEqual({
      success: false,
      errors: [
        `packages/ui/src/components/foo/foo.tsx has no **Source:** line in ${COMPONENTS_DOC}`,
        `${FLAT_DIRS[0]}/foo.tsx has no **Source:** line in ${COMPONENTS_DOC}`,
      ],
    })
  })

  it("fails when a component folder is missing its story, docs page or test", () => {
    write(COMPONENTS_DOC, SOURCES.map(source).join("\n"))
    fs.rmSync(path.join(tmpDir, "packages/ui/src/components/button/button.mdx"))
    fs.rmSync(
      path.join(tmpDir, "packages/ui/src/hooks/use-field/use-field.test.ts")
    )
    fs.rmSync(
      path.join(tmpDir, "packages/ui/src/hooks/use-field/use-field.stories.tsx")
    )

    expect(checkComponentsDoc(tmpDir).errors).toEqual([
      "packages/ui/src/components/button/ is missing button.mdx",
      "packages/ui/src/hooks/use-field/ is missing use-field.stories.tsx",
      "packages/ui/src/hooks/use-field/ is missing use-field.test.tsx or use-field.test.ts",
    ])
  })

  it("fails for a folder without its source file", () => {
    write(COMPONENTS_DOC, SOURCES.map(source).join("\n"))
    write("packages/ui/src/components/bar/index.ts")

    expect(checkComponentsDoc(tmpDir).errors).toEqual([
      "packages/ui/src/components/bar/ has no bar.tsx or bar.ts",
    ])
  })

  it("does not count a plain mention of the path as a section", () => {
    write(COMPONENTS_DOC, SOURCES.map((file) => `see ${file}`).join("\n"))

    expect(checkComponentsDoc(tmpDir).errors).toHaveLength(SOURCES.length)
  })

  it("fails when the doc is missing", () => {
    expect(checkComponentsDoc(tmpDir)).toEqual({
      success: false,
      errors: [`${COMPONENTS_DOC} does not exist`],
    })
  })
})

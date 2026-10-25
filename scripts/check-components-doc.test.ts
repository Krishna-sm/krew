import { afterEach, beforeEach, describe, expect, it } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  checkComponentsDoc,
  COMPONENT_DIRS,
  COMPONENTS_DOC,
} from "./check-components-doc"

const source = (file: string) => `**Source:** [\`${file}\`](../${file})`

describe("checkComponentsDoc", () => {
  let tmpDir: string

  const write = (file: string, content = "") => {
    fs.mkdirSync(path.dirname(path.join(tmpDir, file)), { recursive: true })
    fs.writeFileSync(path.join(tmpDir, file), content)
  }

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "components-doc-test-"))
    for (const dir of COMPONENT_DIRS) {
      write(`${dir}/button.tsx`)
      write(`${dir}/button.test.tsx`)
      write(`${dir}/button.stories.tsx`)
    }
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it("passes when every component file has a Source line", () => {
    write(
      COMPONENTS_DOC,
      COMPONENT_DIRS.map((dir) => source(`${dir}/button.tsx`)).join("\n")
    )

    expect(checkComponentsDoc(tmpDir)).toEqual({ success: true, errors: [] })
  })

  it("fails for a new component without a section, ignoring tests and stories", () => {
    write(
      COMPONENTS_DOC,
      COMPONENT_DIRS.map((dir) => source(`${dir}/button.tsx`)).join("\n")
    )
    write("packages/ui/src/components/foo.tsx")

    expect(checkComponentsDoc(tmpDir)).toEqual({
      success: false,
      errors: [
        `packages/ui/src/components/foo.tsx has no **Source:** line in ${COMPONENTS_DOC}`,
      ],
    })
  })

  it("does not count a plain mention of the path as a section", () => {
    write(
      COMPONENTS_DOC,
      COMPONENT_DIRS.map((dir) => `see ${dir}/button.tsx`).join("\n")
    )

    expect(checkComponentsDoc(tmpDir).errors).toHaveLength(2)
  })

  it("fails when the doc is missing", () => {
    expect(checkComponentsDoc(tmpDir)).toEqual({
      success: false,
      errors: [`${COMPONENTS_DOC} does not exist`],
    })
  })
})

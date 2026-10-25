import path from "node:path"
import { describe, expect, it } from "vitest"
import { checkMdxText, findTextOnOwnLine } from "./check-mdx-text"

describe("findTextOnOwnLine", () => {
  it("flags a JSX element whose text sits on its own line", async () => {
    const source = `<Button>\n  <Typography as="span">\n    Repository\n  </Typography>\n</Button>\n`
    expect(await findTextOnOwnLine(source, "fixture.mdx")).toEqual([
      expect.stringContaining("fixture.mdx:2 <Typography>"),
    ])
  })

  it("passes text on the tag's line", async () => {
    const source = `<Button>\n  <Typography as="span">Repository</Typography>\n</Button>\n`
    expect(await findTextOnOwnLine(source, "fixture.mdx")).toEqual([])
  })
})

describe("stories MDX", () => {
  it("keeps every JSX text child on its tag's line", async () => {
    expect(
      await checkMdxText(path.join(import.meta.dirname, "../stories"))
    ).toEqual([])
  })
})

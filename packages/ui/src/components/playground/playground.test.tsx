import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Typography } from "../typography"
import { Playground } from "./playground"

describe("Playground (Web)", () => {
  it("renders framed layout canvas wrapper by default", () => {
    const html = renderToString(
      <Playground>
        <Typography>Canvas Content</Typography>
      </Playground>
    )

    expect(html).toContain('data-playground="root"')
    expect(html).toContain('data-variant="framed"')
    expect(html).toContain("rounded-2xl")
    expect(html).toContain("Canvas Content")
  })

  it("supports flush variant without margin and borders", () => {
    const html = renderToString(
      <Playground variant="flush">
        <Typography>Flush Content</Typography>
      </Playground>
    )

    expect(html).toContain('data-variant="flush"')
    expect(html).toContain("rounded-none")
    expect(html).toContain("Flush Content")
  })
})

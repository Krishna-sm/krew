import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Typography } from "../typography"
import { Topbar } from "./topbar"

describe("Topbar (Web)", () => {
  it("renders with left branding slot and right actions slot", () => {
    const html = renderToString(
      <Topbar>
        <Topbar.Left>
          <Typography as="span">Left Action</Typography>
        </Topbar.Left>
        <Topbar.Right>
          <Typography as="span">Right Action</Typography>
        </Topbar.Right>
      </Topbar>
    )

    expect(html).toContain('data-topbar="root"')
    expect(html).toContain('data-topbar="left"')
    expect(html).toContain("Left Action")
    expect(html).toContain('data-topbar="right"')
    expect(html).toContain("Right Action")
  })
})

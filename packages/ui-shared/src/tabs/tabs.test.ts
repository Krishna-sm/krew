import { describe, expect, it } from "vitest"
import { TABS_VARIANTS } from "./index"

describe("Tabs shared definitions", () => {
  it("includes all four supported variants", () => {
    expect(TABS_VARIANTS).toEqual(["section", "line", "switcher", "pills"])
  })
})

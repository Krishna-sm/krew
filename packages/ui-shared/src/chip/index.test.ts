import { describe, expect, it } from "vitest"

import { CHIP_SIZES, CHIP_VARIANTS } from "./index"

describe("Chip shared types and constants", () => {
  it("defines standard chip variants", () => {
    expect(CHIP_VARIANTS).toEqual(["filter", "input", "ghost", "outline"])
  })

  it("defines standard chip sizes", () => {
    expect(CHIP_SIZES).toEqual(["sm", "md"])
  })
})

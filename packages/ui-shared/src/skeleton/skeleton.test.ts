import { describe, expect, it } from "vitest"
import { SKELETON_RADII, SKELETON_VARIANTS } from "./index"

describe("skeleton shared", () => {
  it("defines skeleton variants and radii", () => {
    expect(SKELETON_VARIANTS).toEqual(["text", "circular", "rectangular"])
    expect(SKELETON_RADII).toEqual(["card", "button", "chip", "none"])
  })
})

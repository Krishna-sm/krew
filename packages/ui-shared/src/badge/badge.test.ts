import { describe, expect, it } from "vitest"
import { BADGE_VARIANTS, type BadgeVariant } from "./index"

describe("badge shared", () => {
  it("defines all badge variants", () => {
    expect(BADGE_VARIANTS).toEqual([
      "success",
      "warning",
      "danger",
      "info",
      "neutral",
    ])
    const variant: BadgeVariant = "success"
    expect(BADGE_VARIANTS).toContain(variant)
  })
})

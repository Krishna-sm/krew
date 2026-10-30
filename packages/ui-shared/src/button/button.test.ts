import { describe, expect, it } from "vitest"
import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type ButtonSize,
  type ButtonVariant,
} from "./index"

describe("button shared", () => {
  it("defines all button variants and sizes", () => {
    expect(BUTTON_VARIANTS).toEqual([
      "primary",
      "secondary",
      "ghost",
      "destructive",
    ])
    expect(BUTTON_SIZES).toEqual(["sm", "md", "lg"])

    const variant: ButtonVariant = "primary"
    const size: ButtonSize = "md"
    expect(BUTTON_VARIANTS).toContain(variant)
    expect(BUTTON_SIZES).toContain(size)
  })
})

import { describe, expect, it } from "vitest"
import {
  CARD_PADDING_CLASSES,
  CARD_PADDINGS,
  CARD_VARIANT_CLASSES,
  CARD_VARIANTS,
} from "./index"

describe("card shared", () => {
  it("defines card variants and paddings correctly", () => {
    expect(CARD_VARIANTS).toEqual(["base", "highlight"])
    expect(CARD_PADDINGS).toEqual(["none", "sm", "md", "lg"])
  })

  it("maps variants and paddings to classes", () => {
    expect(CARD_VARIANT_CLASSES.base).toBe("bg-surface border-border")
    expect(CARD_VARIANT_CLASSES.highlight).toBe("bg-brand-soft border-brand/30")
    expect(CARD_PADDING_CLASSES.md).toBe("p-4")
  })
})

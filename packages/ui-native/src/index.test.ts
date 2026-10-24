import { describe, expect, it } from "vitest"
import { tokens } from "./index"

describe("ui-native tokens", () => {
  it("exports calibrated brand tokens", () => {
    expect(tokens.brand.light).toBe("#1E9E6A")
    expect(tokens.brand.dark).toBe("#34C88A")
    expect(tokens.brand.textLight).toBe("#0F7A50")
  })

  it("exports required radius scale", () => {
    expect(tokens.radius.button).toBe(12)
    expect(tokens.radius.card).toBe(16)
    expect(tokens.radius.sheet).toBe(24)
  })
})

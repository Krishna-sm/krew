import { describe, expect, it } from "vitest"
import { ICON_SIZES } from "./index"

describe("icon shared", () => {
  it("defines icon sizes map correctly", () => {
    expect(ICON_SIZES).toEqual({
      sm: 20,
      md: 22,
      lg: 24,
    })
  })
})

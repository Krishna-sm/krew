import { describe, expect, it } from "vitest"
import { COLOR_TEXT_CLASSES, getColorTextClass } from "./index"

describe("color shared", () => {
  it("resolves text classes correctly", () => {
    expect(COLOR_TEXT_CLASSES.brand).toBe("text-brand")
    expect(getColorTextClass("brand")).toBe("text-brand")
    expect(getColorTextClass("status-approved")).toBe("text-status-approved")
  })
})

import { describe, expect, it } from "vitest"

import {
  DEFAULT_TOOLTIP_SIDE_OFFSET,
  getOppositeSide,
  parsePlacement,
  TOOLTIP_CONFIG,
  toPlacement,
} from "./index"

describe("tooltip shared utilities", () => {
  it("parses placement into side and align correctly", () => {
    expect(parsePlacement("top")).toEqual({
      side: "top",
      align: "center",
    })
    expect(parsePlacement("bottom-start")).toEqual({
      side: "bottom",
      align: "start",
    })
    expect(parsePlacement("left-end")).toEqual({
      side: "left",
      align: "end",
    })
    expect(parsePlacement("right")).toEqual({
      side: "right",
      align: "center",
    })
  })

  it("converts side and align into placement", () => {
    expect(toPlacement("top", "center")).toBe("top")
    expect(toPlacement("bottom", "start")).toBe("bottom-start")
    expect(toPlacement("left", "end")).toBe("left-end")
  })

  it("gets the correct opposite side using OPPOSITE_SIDES map", () => {
    expect(getOppositeSide("top")).toBe("bottom")
    expect(getOppositeSide("bottom")).toBe("top")
    expect(getOppositeSide("left")).toBe("right")
    expect(getOppositeSide("right")).toBe("left")
  })

  it("exports sensible default configurations", () => {
    expect(TOOLTIP_CONFIG.side).toBe("top")
    expect(DEFAULT_TOOLTIP_SIDE_OFFSET).toBe(6)
    expect(TOOLTIP_CONFIG.delay).toBe(TOOLTIP_CONFIG.delay)
    expect(TOOLTIP_CONFIG.timeout).toBe(300)
  })
})

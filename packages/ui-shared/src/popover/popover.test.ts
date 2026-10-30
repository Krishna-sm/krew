import { describe, expect, it } from "vitest"
import {
  DEFAULT_ARROW_PADDING,
  DEFAULT_POPOVER_COLLISION_PADDING,
  DEFAULT_POPOVER_SIDE_OFFSET,
  getOppositeSide,
  OPPOSITE_SIDES,
  parsePlacement,
  POPOVER_ALIGNS,
  POPOVER_CONFIG,
  POPOVER_PLACEMENTS,
  POPOVER_SIDES,
  toPlacement,
} from "./index"

describe("popover shared utilities", () => {
  it("exports valid side, align, and placement constants", () => {
    expect(POPOVER_SIDES).toEqual(["top", "bottom", "left", "right"])
    expect(POPOVER_ALIGNS).toEqual(["start", "center", "end"])
    expect(POPOVER_PLACEMENTS).toContain("bottom")
    expect(POPOVER_PLACEMENTS).toContain("top-start")
    expect(POPOVER_PLACEMENTS).toContain("right-end")
    expect(POPOVER_CONFIG.sideOffset).toBe(8)
    expect(DEFAULT_POPOVER_SIDE_OFFSET).toBe(8)
    expect(DEFAULT_POPOVER_COLLISION_PADDING).toBe(12)
    expect(DEFAULT_ARROW_PADDING).toBe(8)
  })

  it("parses placement into side and align correctly", () => {
    expect(parsePlacement("bottom")).toEqual({
      side: "bottom",
      align: "center",
    })
    expect(parsePlacement("top-start")).toEqual({ side: "top", align: "start" })
    expect(parsePlacement("right-end")).toEqual({ side: "right", align: "end" })
    expect(parsePlacement("left")).toEqual({ side: "left", align: "center" })
  })

  it("converts side and align into placement", () => {
    expect(toPlacement("bottom", "center")).toBe("bottom")
    expect(toPlacement("top", "start")).toBe("top-start")
    expect(toPlacement("right", "end")).toBe("right-end")
  })

  it("gets the correct opposite side using OPPOSITE_SIDES map", () => {
    expect(OPPOSITE_SIDES.top).toBe("bottom")
    expect(getOppositeSide("top")).toBe("bottom")
    expect(getOppositeSide("bottom")).toBe("top")
    expect(getOppositeSide("left")).toBe("right")
    expect(getOppositeSide("right")).toBe("left")
  })
})

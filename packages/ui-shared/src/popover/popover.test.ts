import { describe, expect, it } from "vitest"

import { getOppositeSide, parsePlacement, toPlacement } from "./index"

describe("popover shared utilities", () => {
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
    expect(getOppositeSide("top")).toBe("bottom")
    expect(getOppositeSide("bottom")).toBe("top")
    expect(getOppositeSide("left")).toBe("right")
    expect(getOppositeSide("right")).toBe("left")
  })
})

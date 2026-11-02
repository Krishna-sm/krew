import { describe, expect, it } from "vitest"
import { TABLE_ALIGNS, TABLE_DENSITIES } from "./index"

describe("Table shared definitions", () => {
  it("includes all alignment and density options", () => {
    expect(TABLE_ALIGNS).toEqual(["left", "center", "right"])
    expect(TABLE_DENSITIES).toEqual(["normal", "compact"])
  })
})

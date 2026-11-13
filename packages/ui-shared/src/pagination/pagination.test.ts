import { describe, expect, it } from "vitest"

import { getPaginationRange } from "./index"

describe("getPaginationRange", () => {
  it("returns full range when total pages are small", () => {
    expect(getPaginationRange(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it("adds right ellipsis when on first few pages", () => {
    expect(getPaginationRange(1, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10])
  })

  it("adds left ellipsis when on last few pages", () => {
    expect(getPaginationRange(10, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10])
  })

  it("adds both ellipses when in the middle", () => {
    expect(getPaginationRange(5, 10)).toEqual([
      1,
      "ellipsis",
      4,
      5,
      6,
      "ellipsis",
      10,
    ])
  })
})

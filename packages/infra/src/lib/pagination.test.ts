import { describe, expect, it } from "vitest"
import { DEFAULT_PAGE_SIZE } from "./pagination"

describe("pagination", () => {
  it("defines DEFAULT_PAGE_SIZE as 25", () => {
    expect(DEFAULT_PAGE_SIZE).toBe(25)
  })
})

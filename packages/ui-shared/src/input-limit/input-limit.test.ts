import { describe, expect, it } from "vitest"

import {
  clampMaxLength,
  formatCharacterCount,
  getCharacterCount,
  getCharacterLimitStatus,
} from "./input-limit"

describe("input-limit utilities", () => {
  describe("getCharacterCount", () => {
    it("handles null, undefined, and empty string", () => {
      expect(getCharacterCount(null)).toBe(0)
      expect(getCharacterCount(undefined)).toBe(0)
      expect(getCharacterCount("")).toBe(0)
    })

    it("handles strings, numbers, and arrays", () => {
      expect(getCharacterCount("hello")).toBe(5)
      expect(getCharacterCount(12345)).toBe(5)
      expect(getCharacterCount(["a", "bc"])).toBe(3)
    })
  })

  describe("clampMaxLength", () => {
    it("clamps string to maxLength", () => {
      expect(clampMaxLength("hello world", 5)).toBe("hello")
      expect(clampMaxLength("hi", 5)).toBe("hi")
    })

    it("leaves string untouched when maxLength is undefined or negative", () => {
      expect(clampMaxLength("hello world", undefined)).toBe("hello world")
      expect(clampMaxLength("hello world", -1)).toBe("hello world")
    })
  })

  describe("getCharacterLimitStatus", () => {
    it("returns default when no limit or far below 90%", () => {
      expect(getCharacterLimitStatus(5, undefined)).toBe("default")
      expect(getCharacterLimitStatus(50, 100)).toBe("default")
      expect(getCharacterLimitStatus(89, 100)).toBe("default")
    })

    it("returns approaching at 90% or above up to limit - 1", () => {
      expect(getCharacterLimitStatus(90, 100)).toBe("approaching")
      expect(getCharacterLimitStatus(99, 100)).toBe("approaching")
      expect(getCharacterLimitStatus(9, 10)).toBe("approaching")
    })

    it("returns reached when count equals max", () => {
      expect(getCharacterLimitStatus(100, 100)).toBe("reached")
      expect(getCharacterLimitStatus(10, 10)).toBe("reached")
    })

    it("returns exceeded when count exceeds max", () => {
      expect(getCharacterLimitStatus(101, 100)).toBe("exceeded")
    })
  })

  describe("formatCharacterCount", () => {
    it("formats current and max as current/max", () => {
      expect(formatCharacterCount(12, 50)).toBe("12/50")
      expect(formatCharacterCount(0, 100)).toBe("0/100")
    })
  })
})

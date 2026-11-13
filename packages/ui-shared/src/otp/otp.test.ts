import { describe, expect, it } from "vitest"

import { parseOtpPaste, sanitizeOtp } from "./otp"

describe("sanitizeOtp", () => {
  it("strips non-digits when type is number", () => {
    expect(sanitizeOtp("12-34 56", 6, "number")).toBe("123456")
    expect(sanitizeOtp("abc123xyz", 6, "number")).toBe("123")
    expect(sanitizeOtp("12.34", 6, "number")).toBe("1234")
  })

  it("clamps digits to specified length", () => {
    expect(sanitizeOtp("123456789", 6, "number")).toBe("123456")
    expect(sanitizeOtp("123456", 4, "number")).toBe("1234")
  })

  it("handles text type by keeping alphanumeric characters", () => {
    expect(sanitizeOtp("AB-12 CD", 6, "text")).toBe("AB12CD")
    expect(sanitizeOtp("A!@#B$1", 6, "text")).toBe("AB1")
  })

  it("handles empty or falsy strings", () => {
    expect(sanitizeOtp("", 6)).toBe("")
  })
})

describe("parseOtpPaste", () => {
  it("replaces entire value when pasted string length >= length", () => {
    expect(parseOtpPaste("987654", "123", 1, 6)).toBe("987654")
    expect(parseOtpPaste("987-654", "123456", 2, 6)).toBe("987654")
  })

  it("inserts partial paste at targetIndex", () => {
    expect(parseOtpPaste("45", "123", 3, 6)).toBe("12345")
    expect(parseOtpPaste("99", "123456", 1, 6)).toBe("199456")
  })

  it("ignores invalid characters when pasting", () => {
    expect(parseOtpPaste("ab-cd", "123", 0, 6, "number")).toBe("123")
    expect(parseOtpPaste("4 5", "123", 3, 6, "number")).toBe("12345")
  })

  it("supports text type paste", () => {
    expect(parseOtpPaste("XY-Z9", "", 0, 4, "text")).toBe("XYZ9")
  })
})

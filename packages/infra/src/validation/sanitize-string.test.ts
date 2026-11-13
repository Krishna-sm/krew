import { describe, expect, it } from "vitest"

import { sanitizeString } from "./sanitize-string"

describe("sanitizeString", () => {
  it("trims leading and trailing whitespace", () => {
    expect(sanitizeString("  Lead Engineer  ")).toBe("Lead Engineer")
    expect(sanitizeString("\tAssociate\n")).toBe("Associate")
  })

  it("collapses multiple consecutive internal spaces into a single space", () => {
    expect(sanitizeString("Senior    Staff     Engineer")).toBe(
      "Senior Staff Engineer"
    )
    expect(sanitizeString("Head \t of \n Engineering")).toBe(
      "Head of Engineering"
    )
  })

  it("returns an empty string when given only whitespace", () => {
    expect(sanitizeString("   ")).toBe("")
    expect(sanitizeString("\t\n\r ")).toBe("")
    expect(sanitizeString("")).toBe("")
  })

  it("leaves already clean strings untouched", () => {
    expect(sanitizeString("Intern")).toBe("Intern")
    expect(sanitizeString("Senior Engineer")).toBe("Senior Engineer")
  })
})

import { z } from "zod"

/**
 * Validates an array that may arrive as a comma-separated string (e.g. from a URL
 * query parameter). It splits the string by comma, trims whitespace, and removes
 * empty elements before passing the resulting array to Zod.
 */
export function commaSeparatedArray<T extends z.ZodType>(elementSchema: T) {
  return z.preprocess((val) => {
    if (val === undefined || val === null) return undefined
    if (Array.isArray(val)) return val
    if (typeof val === "string")
      return val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    return val
  }, z.array(elementSchema))
}

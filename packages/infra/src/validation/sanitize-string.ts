/**
 * Sanitizes a string by trimming leading and trailing whitespace
 * and collapsing multiple consecutive whitespace characters into a single space.
 */
export function sanitizeString(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

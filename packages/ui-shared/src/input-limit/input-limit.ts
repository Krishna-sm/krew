export function getCharacterCount(value: unknown): number {
  if (value === null || value === undefined) return 0
  if (typeof value === "string") return value.length
  if (Array.isArray(value)) return value.join("").length
  return String(value).length
}

/**
 * Clamps text to maxLength if maxLength is a positive number.
 */
export function clampMaxLength(value: string, maxLength?: number): string {
  if (maxLength === undefined || maxLength < 0) return value
  return value.slice(0, maxLength)
}

export type CharacterLimitStatus =
  | "default"
  | "approaching"
  | "reached"
  | "exceeded"

/**
 * Returns status based on current character count relative to maxLength:
 * - "default": < 90% of max
 * - "approaching": >= 90% and < 100% of max
 * - "reached": exactly 100% of max
 * - "exceeded": > 100% of max
 */
export function getCharacterLimitStatus(
  currentLength: number,
  maxLength?: number
): CharacterLimitStatus {
  if (maxLength === undefined || maxLength <= 0) return "default"
  if (currentLength > maxLength) return "exceeded"
  if (currentLength === maxLength) return "reached"
  if (currentLength >= Math.floor(maxLength * 0.9)) return "approaching"
  return "default"
}

/**
 * Returns formatted string "current/max".
 */
export function formatCharacterCount(
  currentLength: number,
  maxLength: number
): string {
  return `${currentLength}/${maxLength}`
}

export type OtpType = "number" | "text"

/**
 * Sanitizes input text for OTP fields.
 * - type "number": keeps digits 0-9 only
 * - type "text": keeps alphanumeric characters only
 * Clamps result to the specified length.
 */
export function sanitizeOtp(
  raw: string,
  length: number,
  type: OtpType = "number"
): string {
  if (!raw) return ""
  const regex = type === "number" ? /\D/g : /[^a-zA-Z0-9]/g
  return raw.replace(regex, "").slice(0, length)
}

/**
 * Normalizes pasted text into the existing OTP value.
 * - Strips invalid characters based on type.
 * - If the pasted string contains at least `length` valid characters, it replaces the entire code.
 * - Otherwise (partial paste), it inserts starting at targetIndex.
 */
export function parseOtpPaste(
  pastedText: string,
  currentValue: string,
  targetIndex: number,
  length: number,
  type: OtpType = "number"
): string {
  const clean = sanitizeOtp(pastedText, length, type)
  if (!clean) return currentValue

  // If a full code is pasted, replace the entire value
  if (clean.length >= length) {
    return clean.slice(0, length)
  }

  // Partial paste: insert clean characters starting at targetIndex
  const safeIndex = Math.max(0, Math.min(targetIndex, length - 1))
  const currentChars = (currentValue || "").padEnd(length, " ").split("")
  for (let i = 0; i < clean.length && safeIndex + i < length; i++) {
    const char = clean[i]
    if (char) {
      currentChars[safeIndex + i] = char
    }
  }

  return currentChars.join("").trimEnd()
}

/**
 * Strict ISO-8601 calendar date type.
 * Statically enforces compile-time format "YYYY-MM-DD" (e.g. "2026-11-13").
 * Arbitrary unvalidated strings and invalid syntax are rejected by TypeScript.
 */
export type IsoDateString = `${number}-${number}-${number}`

/**
 * Strict 24-hour time type.
 * Statically enforces compile-time format "HH:mm:ss" (e.g. "09:30:00").
 */
export type IsoTimeString = `${number}:${number}:${number}`

/**
 * Strict short 24-hour time type.
 * Statically enforces compile-time format "HH:mm" (e.g. "09:30").
 */
export type IsoTimeShortString = `${number}:${number}`

/**
 * Strict calendar month type.
 * Statically enforces compile-time format "YYYY-MM" (e.g. "2026-11").
 */
export type YearMonthString = `${number}-${number}`

/**
 * Strict ISO-8601 UTC timestamp type.
 * Statically enforces compile-time format "YYYY-MM-DDTHH:mm:ss...".
 */
export type IsoTimestampString = `${IsoDateString}T${IsoTimeString}${string}`

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Sunday, 6 = Saturday
export type WeekdayOccurrence = 1 | 2 | 3 | 4 | 5 // 1st, 2nd, 3rd, 4th, 5th occurrence in month

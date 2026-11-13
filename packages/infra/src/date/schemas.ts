import { isValid, parse, parseISO } from "date-fns"
import { z } from "zod"

import { DATE_PATTERN, REGEX } from "./constants"
import type {
  DayOfWeek,
  IsoDateString,
  IsoTimeShortString,
  IsoTimeString,
  IsoTimestampString,
  WeekdayOccurrence,
  YearMonthString,
} from "./types"

export const isoDateSchema: z.ZodType<IsoDateString> = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_DATE,
    `Invalid date format. Expected ${DATE_PATTERN.ISO_DATE}`
  )
  .refine(
    (val) => {
      const parsed = parse(val, DATE_PATTERN.ISO_DATE, new Date(2000, 0, 1))
      return isValid(parsed)
    },
    { message: "Invalid calendar date" }
  )
  .transform((val) => val as IsoDateString)

export const isoTimeSchema: z.ZodType<IsoTimeString> = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_TIME,
    `Invalid time format. Expected ${DATE_PATTERN.ISO_TIME} or ${DATE_PATTERN.ISO_TIME_SHORT} (24h)`
  )
  .transform((val) => (val.length === 5 ? `${val}:00` : val) as IsoTimeString)

export const isoTimeShortSchema: z.ZodType<IsoTimeShortString> = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_TIME,
    `Invalid time format. Expected ${DATE_PATTERN.ISO_TIME_SHORT} (24h)`
  )
  .transform(
    (val) =>
      (val.length === 8 ? val.substring(0, 5) : val) as IsoTimeShortString
  )

export const yearMonthSchema: z.ZodType<YearMonthString> = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_MONTH,
    `Invalid month format. Expected ${DATE_PATTERN.ISO_MONTH}`
  )
  .transform((val) => val as YearMonthString)

export const isoTimestampSchema: z.ZodType<IsoTimestampString> = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_TIMESTAMP,
    `Invalid timestamp format. Expected ISO-8601 UTC timestamp`
  )
  .refine((val) => isValid(parseISO(val)), {
    message: "Invalid ISO timestamp",
  })
  .transform((val) => val as IsoTimestampString)

export const dayOfWeekSchema = z
  .number()
  .int()
  .min(0)
  .max(6) as z.ZodType<DayOfWeek>

export const weekdayOccurrenceSchema = z
  .number()
  .int()
  .min(1)
  .max(5) as z.ZodType<WeekdayOccurrence>

/**
 * Validates and safely casts an arbitrary string to a strict IsoDateString.
 * Throws ZodError if invalid.
 */
export function toIsoDate(val: string): IsoDateString {
  return isoDateSchema.parse(val)
}

/**
 * Validates and safely casts an arbitrary string to a strict IsoTimeString ("HH:mm:ss").
 * Normalizes "HH:mm" to "HH:mm:00". Throws ZodError if invalid.
 */
export function toIsoTime(val: string): IsoTimeString {
  return isoTimeSchema.parse(val)
}

/**
 * Validates and safely casts an arbitrary string to a strict YearMonthString ("yyyy-MM").
 * Throws ZodError if invalid.
 */
export function toYearMonth(val: string): YearMonthString {
  return yearMonthSchema.parse(val)
}

/**
 * Validates and safely casts a string, epoch ms number, or Date to a strict IsoTimestampString.
 * Throws ZodError or Error if invalid.
 */
export function toIsoTimestamp(
  val: string | number | Date
): IsoTimestampString {
  if (val instanceof Date) {
    if (isNaN(val.getTime())) throw new Error("Invalid Date")
    return val.toISOString() as IsoTimestampString
  }
  if (typeof val === "number") {
    const d = new Date(val)
    if (isNaN(d.getTime())) throw new Error("Invalid timestamp number")
    return d.toISOString() as IsoTimestampString
  }
  return isoTimestampSchema.parse(val)
}

/**
 * Type guard for IsoDateString.
 */
export function isIsoDate(val: unknown): val is IsoDateString {
  return typeof val === "string" && isoDateSchema.safeParse(val).success
}

/**
 * Type guard for IsoTimeString.
 */
export function isIsoTime(val: unknown): val is IsoTimeString {
  return typeof val === "string" && isoTimeSchema.safeParse(val).success
}

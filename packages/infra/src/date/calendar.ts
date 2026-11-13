import type {
  DayOfWeek,
  IsoDateString,
  WeekdayOccurrence,
  YearMonthString,
} from "./types"

const DAY_MS = 86_400_000

/**
 * Creates a Date object from numeric calendar parts at UTC midnight.
 * Guarantees zero timezone drift across any runtime environment.
 */
export function createDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day))
}

/**
 * Parses an ISO date string ("yyyy-MM-dd") or Date object into a Date object at UTC midnight.
 * Guarantees zero timezone drift across any client or server environment.
 */
export function parseIsoDate(input: IsoDateString | Date): Date {
  if (input instanceof Date) return input
  const parts = input.split("-")
  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])
  return createDate(year, month, day)
}

/**
 * Formats a Date object into an IsoDateString ("yyyy-MM-dd") using its UTC representation.
 */
export function dateToIsoDate(date: Date): IsoDateString {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}` as IsoDateString
}

export const formatIsoDate = dateToIsoDate

/**
 * Creates an IsoDateString from numeric calendar parts via Date object.
 */
export function createDateOnly(
  year: number,
  month: number,
  day: number
): IsoDateString {
  return dateToIsoDate(createDate(year, month, day))
}

/**
 * Returns the day of the week: 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 * Accepts either Date objects or IsoDateString.
 */
export function getDayOfWeek(input: IsoDateString | Date): DayOfWeek {
  const date = parseIsoDate(input)
  return date.getUTCDay() as DayOfWeek
}

/**
 * Returns the 1-based occurrence of a weekday in its month (1 to 5).
 * Formula: ceil(dayOfMonth / 7).
 * Used for 2nd and 4th Saturday calculations.
 */
export function getNthWeekdayOccurrence(
  input: IsoDateString | Date
): WeekdayOccurrence {
  const date = parseIsoDate(input)
  const dayOfMonth = date.getUTCDate()
  return Math.ceil(dayOfMonth / 7) as WeekdayOccurrence
}

/**
 * Adds or subtracts days from a calendar date with zero timezone drift.
 */
export function addDays(
  input: IsoDateString | Date,
  amount: number
): IsoDateString {
  const date = parseIsoDate(input)
  date.setUTCDate(date.getUTCDate() + amount)
  return dateToIsoDate(date)
}

/**
 * Calculates the difference in full calendar days (b - a).
 */
export function diffInDays(
  a: IsoDateString | Date,
  b: IsoDateString | Date
): number {
  const msA = parseIsoDate(a).getTime()
  const msB = parseIsoDate(b).getTime()
  return Math.round((msB - msA) / DAY_MS)
}

/**
 * Returns all dates ("yyyy-MM-dd") within a given month ("yyyy-MM") using Date objects.
 */
export function getDaysInMonth(
  yearMonth: YearMonthString | Date
): IsoDateString[] {
  let year: number
  let month: number

  if (yearMonth instanceof Date) {
    year = yearMonth.getUTCFullYear()
    month = yearMonth.getUTCMonth() + 1
  } else {
    const [yStr, mStr] = yearMonth.split("-")
    year = Number(yStr)
    month = Number(mStr)
  }

  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const mStr = String(month).padStart(2, "0")
  const dates: IsoDateString[] = []

  for (let day = 1; day <= lastDay; day++) {
    const dStr = String(day).padStart(2, "0")
    dates.push(`${year}-${mStr}-${dStr}` as IsoDateString)
  }

  return dates
}

/**
 * Returns whether date `a` is strictly before date `b`.
 */
export function isDateBefore(
  a: IsoDateString | Date,
  b: IsoDateString | Date
): boolean {
  return parseIsoDate(a).getTime() < parseIsoDate(b).getTime()
}

/**
 * Returns whether date `a` is strictly after date `b`.
 */
export function isDateAfter(
  a: IsoDateString | Date,
  b: IsoDateString | Date
): boolean {
  return parseIsoDate(a).getTime() > parseIsoDate(b).getTime()
}

/**
 * Returns whether date `a` is identical to date `b`.
 */
export function isSameDate(
  a: IsoDateString | Date,
  b: IsoDateString | Date
): boolean {
  return parseIsoDate(a).getTime() === parseIsoDate(b).getTime()
}

/**
 * Returns whether `target` falls between `start` and `end` (inclusive).
 */
export function isDateBetween(
  target: IsoDateString | Date,
  start: IsoDateString | Date,
  end: IsoDateString | Date
): boolean {
  const t = parseIsoDate(target).getTime()
  return t >= parseIsoDate(start).getTime() && t <= parseIsoDate(end).getTime()
}

/**
 * Returns today's calendar date in local system time formatted as "yyyy-MM-dd".
 */
export function localToday(now = new Date()): IsoDateString {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}` as IsoDateString
}

/**
 * Returns today's calendar date in UTC time formatted as "yyyy-MM-dd".
 */
export function utcToday(now = new Date()): IsoDateString {
  return dateToIsoDate(now)
}

/**
 * Extracts the YearMonthString ("yyyy-MM") from an IsoDateString or Date object.
 */
export function extractYearMonth(input: IsoDateString | Date): YearMonthString {
  if (input instanceof Date) {
    const y = input.getUTCFullYear()
    const m = String(input.getUTCMonth() + 1).padStart(2, "0")
    return `${y}-${m}` as YearMonthString
  }
  return input.substring(0, 7) as YearMonthString
}

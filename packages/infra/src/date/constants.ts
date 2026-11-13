export const DATE_PATTERN = {
  ISO_DATE: "yyyy-MM-dd",
  ISO_TIME: "HH:mm:ss",
  ISO_TIME_SHORT: "HH:mm",
  ISO_MONTH: "yyyy-MM",
  YEAR_MONTH: "yyyy-MM",
  ISO_TIMESTAMP: "yyyy-MM-dd'T'HH:mm:ss.SSSXXX",
} as const

/**
 * Locked human-readable display patterns across the entire application.
 * Fixed to a single unambiguous format for dates, times, and timestamps.
 */
export const DISPLAY_PATTERN = {
  DATE: "dd MMM yyyy",
  TIME: "hh:mm a",
  DATE_TIME: "dd MMM yyyy, hh:mm a",
} as const

export const REGEX = {
  ISO_DATE: /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/,
  ISO_TIME: /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/,
  ISO_TIME_STRICT: /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/,
  ISO_MONTH: /^\d{4}-(?:0[1-9]|1[0-2])$/,
  ISO_TIMESTAMP:
    /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/,
} as const

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const

export const DISPLAY_LOCALE = "en-US" as const

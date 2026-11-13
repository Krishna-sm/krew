import type { IsoTimestampString } from "./types"

/**
 * Returns current timestamp as an ISO-8601 UTC string ("yyyy-MM-dd'T'HH:mm:ss.SSSZ").
 */
export function nowUtc(): IsoTimestampString {
  return new Date().toISOString() as IsoTimestampString
}

/**
 * Converts an ISO timestamp to Unix epoch milliseconds.
 */
export function toEpochMs(ts: IsoTimestampString): number {
  return new Date(ts).getTime()
}

/**
 * Converts Unix epoch milliseconds to an ISO-8601 UTC timestamp.
 */
export function fromEpochMs(ms: number): IsoTimestampString {
  return new Date(ms).toISOString() as IsoTimestampString
}

/**
 * Converts an ISO timestamp string into a Date object.
 */
export function isoTimestampToDate(ts: IsoTimestampString): Date {
  return new Date(ts)
}

/**
 * Converts a Date object into an IsoTimestampString.
 */
export function dateToIsoTimestamp(date: Date): IsoTimestampString {
  return date.toISOString() as IsoTimestampString
}

/**
 * Safely parses any timestamp input (ISO string, epoch ms number, or Date) into a valid Date object.
 */
export function parseTimestamp(
  input: IsoTimestampString | number | Date | string
): Date {
  if (input instanceof Date) return input
  return new Date(input)
}

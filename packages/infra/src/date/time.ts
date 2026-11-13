import { addMinutes, format } from "date-fns"

import type { IsoTimeShortString, IsoTimeString } from "./types"

const MINUTES_PER_DAY = 24 * 60

/**
 * Creates a Date object initialized with the given hours, minutes, and seconds
 * on a standard normalized reference date (2000-01-01).
 */
export function createTimeDate(
  hours: number,
  minutes: number,
  seconds = 0
): Date {
  return new Date(2000, 0, 1, hours, minutes, seconds)
}

/**
 * Converts a Date object into a strict IsoTimeString ("HH:mm:ss") using date-fns format.
 */
export function dateToIsoTime(date: Date): IsoTimeString {
  return format(date, "HH:mm:ss") as IsoTimeString
}

/**
 * Creates a strict IsoTimeString ("HH:mm:ss") from numeric hours, minutes, and seconds via Date object.
 * Replaces string-based patterns like toIsoTime("18:30").
 */
export function createTime(
  hours: number,
  minutes: number,
  seconds = 0
): IsoTimeString {
  return dateToIsoTime(createTimeDate(hours, minutes, seconds))
}

/**
 * Parses an IsoTimeString, short time string, or Date into a normalized Date object.
 */
export function parseIsoTime(
  time: IsoTimeString | IsoTimeShortString | Date
): Date {
  if (time instanceof Date) return time
  const [hStr, mStr, sStr] = time.split(":")
  const hours = Number(hStr)
  const minutes = Number(mStr)
  const seconds = sStr ? Number(sStr) : 0
  return createTimeDate(hours, minutes, seconds)
}

/**
 * Converts a 24-hour time (Date or string) into total minutes from midnight.
 */
export function timeToMinutes(
  time: IsoTimeString | IsoTimeShortString | Date
): number {
  const date = parseIsoTime(time)
  return date.getHours() * 60 + date.getMinutes()
}

/**
 * Converts total minutes from midnight into an IsoTimeString ("HH:mm:ss") via Date object.
 */
export function minutesToTime(totalMinutes: number): IsoTimeString {
  const normalized =
    ((totalMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  const hours = Math.floor(normalized / 60)
  const minutes = normalized % 60
  return createTime(hours, minutes)
}

/**
 * Compares two 24-hour times (Date or string). Returns negative if a < b, positive if a > b, 0 if equal.
 */
export function compareTimes(
  a: IsoTimeString | IsoTimeShortString | Date,
  b: IsoTimeString | IsoTimeShortString | Date
): number {
  return timeToMinutes(a) - timeToMinutes(b)
}

/**
 * Checks if time `a` is strictly before time `b` using Date objects.
 */
export function isTimeBefore(
  a: IsoTimeString | IsoTimeShortString | Date,
  b: IsoTimeString | IsoTimeShortString | Date
): boolean {
  return compareTimes(a, b) < 0
}

/**
 * Checks if time `a` is strictly after time `b` using Date objects.
 */
export function isTimeAfter(
  a: IsoTimeString | IsoTimeShortString | Date,
  b: IsoTimeString | IsoTimeShortString | Date
): boolean {
  return compareTimes(a, b) > 0
}

/**
 * Checks if a target time falls between start and end times using Date objects.
 * Correctly accounts for overnight shifts that cross midnight (e.g. 22:00 to 06:00).
 */
export function isTimeBetween(
  target: IsoTimeString | IsoTimeShortString | Date,
  start: IsoTimeString | IsoTimeShortString | Date,
  end: IsoTimeString | IsoTimeShortString | Date
): boolean {
  const targetMins = timeToMinutes(target)
  const startMins = timeToMinutes(start)
  const endMins = timeToMinutes(end)

  if (startMins <= endMins) {
    return targetMins >= startMins && targetMins <= endMins
  }

  // Overnight shift: target must be >= start OR <= end
  return targetMins >= startMins || targetMins <= endMins
}

/**
 * Calculates duration in minutes between start and end times using Date objects.
 * Handles overnight shifts automatically.
 */
export function calculateDurationMinutes(
  start: IsoTimeString | IsoTimeShortString | Date,
  end: IsoTimeString | IsoTimeShortString | Date
): number {
  const startMins = timeToMinutes(start)
  const endMins = timeToMinutes(end)

  if (endMins >= startMins) {
    return endMins - startMins
  }
  // Overnight shift (e.g. 22:00 to 06:00 = 1440 - 1320 + 360 = 480 mins)
  return MINUTES_PER_DAY - startMins + endMins
}

/**
 * Adds minutes to a 24-hour time using date-fns addMinutes on Date objects with clean 24-hour rollover.
 */
export function addMinutesToTime(
  time: IsoTimeString | IsoTimeShortString | Date,
  minutesToAdd: number
): IsoTimeString {
  const date = parseIsoTime(time)
  const updated = addMinutes(date, minutesToAdd)
  return dateToIsoTime(updated)
}

/**
 * Formats a 24-hour time into short "HH:mm" using date-fns format.
 */
export function toShortTime(
  time: IsoTimeString | IsoTimeShortString | Date
): IsoTimeShortString {
  const date = parseIsoTime(time)
  return format(date, "HH:mm") as IsoTimeShortString
}

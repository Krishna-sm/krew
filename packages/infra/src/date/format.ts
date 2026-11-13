import { format, parseISO } from "date-fns"

import { DISPLAY_PATTERN } from "./constants"

function toDate(input: Date | number | string): Date {
  if (input instanceof Date) return input
  if (typeof input === "number") return new Date(input)
  if (input.includes("T")) return parseISO(input)
  const [y, m, d] = input.split("-").map(Number)
  return new Date(y!, m! - 1, d!, 12)
}

export function formatDisplayDate(input: Date | number | string): string {
  return format(toDate(input), DISPLAY_PATTERN.DATE)
}

export function formatDisplayTime(input: Date | number | string): string {
  if (typeof input === "string" && !input.includes("T")) {
    const [h = 0, m = 0] = input.split(":").map(Number)
    return format(new Date(2000, 0, 1, h, m), DISPLAY_PATTERN.TIME)
  }
  return format(toDate(input), DISPLAY_PATTERN.TIME)
}

export function formatDisplayDateTime(input: Date | number | string): string {
  return format(toDate(input), DISPLAY_PATTERN.DATE_TIME)
}

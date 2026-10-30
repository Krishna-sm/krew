export interface CalendarDate {
  readonly year: number
  readonly month: number
  readonly day: number
}

export interface YearMonth {
  readonly year: number
  readonly month: number
}

export type WeekStart = 0 | 1

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_MS = 86_400_000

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

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const

function toUtcMs({ year, month, day }: CalendarDate): number {
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date.getTime()
}

function fromUtcMs(ms: number): CalendarDate {
  const date = new Date(ms)
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  }
}

export function daysInMonth(year: number, month: number): number {
  return fromUtcMs(toUtcMs({ year, month: month + 1, day: 1 }) - DAY_MS).day
}

export function parseIsoDate(value: string): CalendarDate | null {
  const match = ISO_DATE.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return null
  }
  return { year, month, day }
}

const pad = (value: number, length: number) =>
  String(value).padStart(length, "0")

export function formatIsoDate({ year, month, day }: CalendarDate): string {
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
}

export function localToday(now: Date): CalendarDate {
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  }
}

export function compareDates(a: CalendarDate, b: CalendarDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day
}

export function isSameDate(a: CalendarDate | null, b: CalendarDate | null) {
  return a !== null && b !== null && compareDates(a, b) === 0
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS)
}

export function addMonths(date: CalendarDate, months: number): CalendarDate {
  const index = date.year * 12 + (date.month - 1) + months
  const year = Math.floor(index / 12)
  const month = index - year * 12 + 1
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) }
}

export function dayOfWeek(date: CalendarDate): number {
  return new Date(toUtcMs(date)).getUTCDay()
}

export function daysFromWeekStart(date: CalendarDate, weekStartsOn: WeekStart) {
  return (dayOfWeek(date) - weekStartsOn + 7) % 7
}

export const WEEKS_PER_MONTH_GRID = 6

export interface MonthCell {
  date: CalendarDate
  inMonth: boolean
}

export function buildMonthGrid(
  { year, month }: YearMonth,
  weekStartsOn: WeekStart
): MonthCell[][] {
  const first = { year, month, day: 1 }
  const start = addDays(first, -daysFromWeekStart(first, weekStartsOn))
  return Array.from({ length: WEEKS_PER_MONTH_GRID }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const date = addDays(start, week * 7 + weekday)
      return { date, inMonth: date.year === year && date.month === month }
    })
  )
}

export function weekdayHeader(weekStartsOn: WeekStart) {
  return Array.from({ length: 7 }, (_, index) => {
    const name = WEEKDAY_NAMES[(index + weekStartsOn) % 7] ?? ""
    return { name, short: name.slice(0, 1) }
  })
}

export function formatMonthYear({ year, month }: YearMonth): string {
  return `${MONTH_NAMES[month - 1]} ${year}`
}

export function formatFullDate(date: CalendarDate): string {
  return `${WEEKDAY_NAMES[dayOfWeek(date)]}, ${date.day} ${MONTH_NAMES[date.month - 1]} ${date.year}`
}

export function formatShortDate(date: CalendarDate): string {
  return `${date.day} ${MONTH_NAMES[date.month - 1]?.slice(0, 3)} ${date.year}`
}

export function dayAccessibleName(
  date: CalendarDate,
  state: { today: boolean; selected: boolean; disabled: boolean }
): string {
  return [
    formatFullDate(date),
    state.today && "today",
    state.selected && "selected",
    state.disabled && "unavailable",
  ]
    .filter(Boolean)
    .join(", ")
}

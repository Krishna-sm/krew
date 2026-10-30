import {
  addDays,
  addMonths,
  compareDates,
  daysFromWeekStart,
  daysInMonth,
  type CalendarDate,
  type WeekStart,
  type YearMonth,
} from "./date"

export interface DateConstraints {
  min?: CalendarDate | null
  max?: CalendarDate | null
  isDateDisabled?: (isoDate: string) => boolean
}

export function isDayDisabled(
  date: CalendarDate,
  { min, max, isDateDisabled }: DateConstraints,
  isoDate: string
): boolean {
  if (min && compareDates(date, min) < 0) return true
  if (max && compareDates(date, max) > 0) return true
  return isDateDisabled?.(isoDate) ?? false
}

export function isMonthDisabled(
  { year, month }: YearMonth,
  { min, max }: DateConstraints
): boolean {
  const last = { year, month, day: daysInMonth(year, month) }
  if (min && compareDates(last, min) < 0) return true
  return Boolean(max && compareDates({ year, month, day: 1 }, max) > 0)
}

export function isYearDisabled(
  year: number,
  { min, max }: DateConstraints
): boolean {
  return Boolean((min && year < min.year) || (max && year > max.year))
}

export const YEAR_BLOCK_RADIUS = 10
export const YEAR_BLOCK_SIZE = YEAR_BLOCK_RADIUS * 2 + 1

export function yearBlock(center: number): number[] {
  return Array.from(
    { length: YEAR_BLOCK_SIZE },
    (_, index) => center - YEAR_BLOCK_RADIUS + index
  )
}

export function isYearBlockDisabled(
  center: number,
  constraints: DateConstraints
) {
  return yearBlock(center).every((year) => isYearDisabled(year, constraints))
}

export function clampDate(
  date: CalendarDate,
  { min, max }: DateConstraints
): CalendarDate {
  if (min && compareDates(date, min) < 0) return min
  if (max && compareDates(date, max) > 0) return max
  return date
}

export type DayNavigationKey =
  | "ArrowLeft"
  | "ArrowRight"
  | "ArrowUp"
  | "ArrowDown"
  | "Home"
  | "End"
  | "PageUp"
  | "PageDown"

const DAY_NAVIGATION_KEYS: ReadonlySet<string> = new Set<DayNavigationKey>([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
  "PageUp",
  "PageDown",
])

export function isDayNavigationKey(key: string): key is DayNavigationKey {
  return DAY_NAVIGATION_KEYS.has(key)
}

export function moveDate(
  date: CalendarDate,
  key: DayNavigationKey,
  weekStartsOn: WeekStart
): CalendarDate {
  switch (key) {
    case "ArrowLeft":
      return addDays(date, -1)
    case "ArrowRight":
      return addDays(date, 1)
    case "ArrowUp":
      return addDays(date, -7)
    case "ArrowDown":
      return addDays(date, 7)
    case "Home":
      return addDays(date, -daysFromWeekStart(date, weekStartsOn))
    case "End":
      return addDays(date, 6 - daysFromWeekStart(date, weekStartsOn))
    case "PageUp":
      return addMonths(date, -1)
    case "PageDown":
      return addMonths(date, 1)
  }
}

interface PickerBase {
  visible: YearMonth
  focused: CalendarDate
  draft: CalendarDate | null
}

export type PickerState =
  | (PickerBase & { view: "day" })
  | (PickerBase & { view: "month" })
  | (PickerBase & { view: "year"; blockCenter: number })

export type PickerEvent =
  | { type: "showMonth"; offset: -1 | 1 }
  | { type: "selectDay"; date: CalendarDate; disabled: boolean }
  | { type: "moveFocus"; key: DayNavigationKey; weekStartsOn: WeekStart }
  | { type: "openMonths" }
  | { type: "selectMonth"; month: number }
  | { type: "openYears" }
  | { type: "selectYear"; year: number }
  | { type: "showYearBlock"; offset: -1 | 1 }

const monthOf = ({ year, month }: CalendarDate): YearMonth => ({ year, month })

export function initialPickerState(
  value: CalendarDate | null,
  today: CalendarDate,
  constraints: DateConstraints
): PickerState {
  const focused = value ?? clampDate(today, constraints)
  return { view: "day", visible: monthOf(focused), focused, draft: value }
}

export function canShowMonth(
  visible: YearMonth,
  offset: -1 | 1,
  constraints: DateConstraints
): boolean {
  return !isMonthDisabled(
    addMonths({ ...visible, day: 1 }, offset),
    constraints
  )
}

export function createPickerReducer(constraints: DateConstraints) {
  return function pickerReducer(
    state: PickerState,
    event: PickerEvent
  ): PickerState {
    switch (event.type) {
      case "showMonth": {
        if (state.view !== "day") return state
        if (!canShowMonth(state.visible, event.offset, constraints)) {
          return state
        }
        const visible = monthOf(
          addMonths({ ...state.visible, day: 1 }, event.offset)
        )
        const focused = clampDate(
          addMonths(state.focused, event.offset),
          constraints
        )
        return { ...state, visible, focused }
      }
      case "selectDay": {
        if (state.view !== "day" || event.disabled) return state
        return {
          ...state,
          visible: monthOf(event.date),
          focused: event.date,
          draft: event.date,
        }
      }
      case "moveFocus": {
        if (state.view !== "day") return state
        const focused = clampDate(
          moveDate(state.focused, event.key, event.weekStartsOn),
          constraints
        )
        return { ...state, visible: monthOf(focused), focused }
      }
      case "openMonths":
        return state.view === "day" ? { ...state, view: "month" } : state
      case "selectMonth": {
        if (state.view !== "month") return state
        const visible = { year: state.visible.year, month: event.month }
        if (isMonthDisabled(visible, constraints)) return state
        const focused = clampDate(
          {
            ...visible,
            day: Math.min(
              state.focused.day,
              daysInMonth(visible.year, visible.month)
            ),
          },
          constraints
        )
        return { view: "day", visible, focused, draft: state.draft }
      }
      case "openYears":
        return state.view === "day" || state.view === "month"
          ? {
              view: "year",
              visible: state.visible,
              focused: state.focused,
              draft: state.draft,
              blockCenter: state.visible.year,
            }
          : state
      case "selectYear": {
        if (state.view !== "year" || isYearDisabled(event.year, constraints)) {
          return state
        }
        return {
          view: "month",
          visible: { year: event.year, month: state.visible.month },
          focused: state.focused,
          draft: state.draft,
        }
      }
      case "showYearBlock": {
        if (state.view !== "year") return state
        const blockCenter = state.blockCenter + event.offset * YEAR_BLOCK_SIZE
        if (isYearBlockDisabled(blockCenter, constraints)) return state
        return { ...state, blockCenter }
      }
    }
  }
}

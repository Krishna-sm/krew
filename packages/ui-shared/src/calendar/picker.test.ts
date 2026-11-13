import { describe, expect, it } from "vitest"

import { formatIsoDate, type CalendarDate } from "./date"
import {
  canShowMonth,
  createPickerReducer,
  initialPickerState,
  isDayDisabled,
  isMonthDisabled,
  isYearBlockDisabled,
  isYearDisabled,
  moveDate,
  yearBlock,
  type DateConstraints,
  type PickerState,
} from "./picker"

const d = (year: number, month: number, day: number): CalendarDate => ({
  year,
  month,
  day,
})
const today = d(2024, 12, 7)
const limits: DateConstraints = { min: d(2024, 3, 15), max: d(2025, 9, 10) }

describe("constraints", () => {
  it("disables days outside min and max, and days the caller rejects", () => {
    const weekendsOff = {
      isDateDisabled: (iso: string) => iso === "2024-12-07",
    }
    expect(isDayDisabled(d(2024, 3, 14), limits, "2024-03-14")).toBe(true)
    expect(isDayDisabled(d(2024, 3, 15), limits, "2024-03-15")).toBe(false)
    expect(isDayDisabled(d(2025, 9, 11), limits, "2025-09-11")).toBe(true)
    expect(isDayDisabled(today, weekendsOff, formatIsoDate(today))).toBe(true)
  })

  it("disables only months entirely outside the range", () => {
    expect(isMonthDisabled({ year: 2024, month: 2 }, limits)).toBe(true)
    expect(isMonthDisabled({ year: 2024, month: 3 }, limits)).toBe(false)
    expect(isMonthDisabled({ year: 2025, month: 9 }, limits)).toBe(false)
    expect(isMonthDisabled({ year: 2025, month: 10 }, limits)).toBe(true)
  })

  it("disables years outside the range", () => {
    expect(isYearDisabled(2023, limits)).toBe(true)
    expect(isYearDisabled(2024, limits)).toBe(false)
    expect(isYearDisabled(2026, limits)).toBe(true)
    expect(isYearDisabled(1990, {})).toBe(false)
  })

  it("spans x−10 to x+10 in a year block", () => {
    const block = yearBlock(2024)
    expect(block).toHaveLength(21)
    expect(block[0]).toBe(2014)
    expect(block.at(-1)).toBe(2034)
    expect(isYearBlockDisabled(2045, limits)).toBe(true)
    expect(isYearBlockDisabled(2024, limits)).toBe(false)
  })

  it("stops the month arrows at the limits", () => {
    expect(canShowMonth({ year: 2024, month: 3 }, -1, limits)).toBe(false)
    expect(canShowMonth({ year: 2024, month: 3 }, 1, limits)).toBe(true)
    expect(canShowMonth({ year: 2025, month: 9 }, 1, limits)).toBe(false)
  })
})

describe("moveDate", () => {
  const sat = d(2024, 12, 7)
  it.each([
    ["ArrowLeft", d(2024, 12, 6)],
    ["ArrowRight", d(2024, 12, 8)],
    ["ArrowUp", d(2024, 11, 30)],
    ["ArrowDown", d(2024, 12, 14)],
    ["Home", d(2024, 12, 2)],
    ["End", d(2024, 12, 8)],
    ["PageUp", d(2024, 11, 7)],
    ["PageDown", d(2025, 1, 7)],
  ] as const)(
    "%s from Saturday 7 December, week from Monday",
    (key, expected) => {
      expect(moveDate(sat, key, 1)).toEqual(expected)
    }
  )

  it("moves Home and End by a Sunday week start", () => {
    expect(moveDate(sat, "Home", 0)).toEqual(d(2024, 12, 1))
    expect(moveDate(sat, "End", 0)).toEqual(sat)
  })
})

describe("picker state", () => {
  const reduce = createPickerReducer(limits)
  const open = (value: CalendarDate | null) =>
    initialPickerState(value, today, limits)

  it("opens on the value, or on today clamped into the range", () => {
    expect(open(d(2025, 1, 20))).toMatchObject({
      view: "day",
      visible: { year: 2025, month: 1 },
      focused: d(2025, 1, 20),
    })
    expect(initialPickerState(null, d(2023, 1, 1), limits).focused).toEqual(
      d(2024, 3, 15)
    )
    expect(open(null).draft).toBeNull()
  })

  it("moves months and keeps focus inside the range", () => {
    const next = reduce(open(d(2024, 4, 20)), { type: "showMonth", offset: -1 })
    expect(next.visible).toEqual({ year: 2024, month: 3 })
    expect(next.focused).toEqual(d(2024, 3, 20))
    expect(reduce(next, { type: "showMonth", offset: -1 })).toBe(next)
  })

  it("selects a day, moving to its month, and ignores a disabled one", () => {
    const start = open(d(2024, 12, 7))
    const picked = reduce(start, {
      type: "selectDay",
      date: d(2025, 1, 2),
      disabled: false,
    })
    expect(picked.draft).toEqual(d(2025, 1, 2))
    expect(picked.visible).toEqual({ year: 2025, month: 1 })
    expect(
      reduce(start, { type: "selectDay", date: d(2024, 12, 8), disabled: true })
    ).toBe(start)
  })

  it("moves keyboard focus across months and stops at the limits", () => {
    const start = open(d(2024, 3, 16))
    const moved = reduce(start, {
      type: "moveFocus",
      key: "ArrowUp",
      weekStartsOn: 1,
    })
    expect(moved.focused).toEqual(d(2024, 3, 15))
    const across = reduce(open(d(2024, 12, 31)), {
      type: "moveFocus",
      key: "ArrowRight",
      weekStartsOn: 1,
    })
    expect(across.visible).toEqual({ year: 2025, month: 1 })
  })

  it("goes day → month view → day view for the picked month", () => {
    const months = reduce(open(d(2024, 12, 31)), { type: "openMonths" })
    expect(months.view).toBe("month")
    expect(reduce(months, { type: "selectMonth", month: 2 })).toBe(months)
    const april = reduce(months, { type: "selectMonth", month: 4 })
    expect(april).toMatchObject({
      view: "day",
      visible: { year: 2024, month: 4 },
      focused: d(2024, 4, 30),
    })
  })

  it("goes to the year view, pages blocks within the range, and picks a year", () => {
    const years = reduce(open(d(2024, 12, 7)), {
      type: "openYears",
    }) as Extract<PickerState, { view: "year" }>
    expect(years.blockCenter).toBe(2024)
    expect(reduce(years, { type: "showYearBlock", offset: 1 })).toBe(years)

    const open2015 = createPickerReducer({})
    const unlimited = open2015(initialPickerState(null, today, {}), {
      type: "openYears",
    })
    const paged = open2015(unlimited, { type: "showYearBlock", offset: 1 })
    expect(paged).toMatchObject({ view: "year", blockCenter: 2045 })

    expect(reduce(years, { type: "selectYear", year: 2026 })).toBe(years)
    expect(reduce(years, { type: "selectYear", year: 2025 })).toMatchObject({
      view: "month",
      visible: { year: 2025, month: 12 },
    })
  })

  it("keeps the draft through every view change", () => {
    let state = open(d(2024, 12, 7))
    for (const event of [
      { type: "openYears" },
      { type: "selectYear", year: 2025 },
      { type: "selectMonth", month: 3 },
    ] as const) {
      state = reduce(state, event)
    }
    expect(state.draft).toEqual(d(2024, 12, 7))
    expect(state.view).toBe("day")
  })
})

import { describe, expect, it } from "vitest"

import {
  addDays,
  addMonths,
  buildMonthGrid,
  dayAccessibleName,
  daysInMonth,
  formatFullDate,
  formatIsoDate,
  formatMonthYear,
  formatShortDate,
  localToday,
  parseIsoDate,
  weekdayHeader,
} from "./date"

describe("parseIsoDate / formatIsoDate", () => {
  it("round-trips a plain date", () => {
    expect(parseIsoDate("2024-12-07")).toEqual({
      year: 2024,
      month: 12,
      day: 7,
    })
    expect(formatIsoDate({ year: 2024, month: 2, day: 9 })).toBe("2024-02-09")
  })

  it.each([
    "2024-02-30",
    "2023-02-29",
    "2024-13-01",
    "2024-00-10",
    "7/12/2024",
    "2024-1-1",
    "",
  ])("rejects %j", (value) => {
    expect(parseIsoDate(value)).toBeNull()
  })

  it("accepts 29 February in a leap year", () => {
    expect(parseIsoDate("2024-02-29")).toEqual({
      year: 2024,
      month: 2,
      day: 29,
    })
  })

  it("keeps years below 100 as written", () => {
    expect(
      formatIsoDate(parseIsoDate("0050-06-01") ?? { year: 0, month: 0, day: 0 })
    ).toBe("0050-06-01")
  })
})

describe("date math", () => {
  it("knows month lengths, including leap February", () => {
    expect(daysInMonth(2024, 2)).toBe(29)
    expect(daysInMonth(2023, 2)).toBe(28)
    expect(daysInMonth(2100, 2)).toBe(28)
    expect(daysInMonth(2000, 2)).toBe(29)
    expect(daysInMonth(2024, 12)).toBe(31)
  })

  it("adds days across month and year boundaries", () => {
    expect(addDays({ year: 2024, month: 12, day: 31 }, 1)).toEqual({
      year: 2025,
      month: 1,
      day: 1,
    })
    expect(addDays({ year: 2024, month: 3, day: 1 }, -1)).toEqual({
      year: 2024,
      month: 2,
      day: 29,
    })
  })

  it("clamps the day when adding months", () => {
    expect(addMonths({ year: 2024, month: 1, day: 31 }, 1)).toEqual({
      year: 2024,
      month: 2,
      day: 29,
    })
    expect(addMonths({ year: 2024, month: 1, day: 15 }, -1)).toEqual({
      year: 2023,
      month: 12,
      day: 15,
    })
    expect(addMonths({ year: 2024, month: 12, day: 15 }, 13)).toEqual({
      year: 2026,
      month: 1,
      day: 15,
    })
  })

  it("reads today from the local clock, with no timezone shift", () => {
    expect(localToday(new Date(2024, 11, 7, 23, 59))).toEqual({
      year: 2024,
      month: 12,
      day: 7,
    })
    expect(localToday(new Date(2024, 11, 8, 0, 1))).toEqual({
      year: 2024,
      month: 12,
      day: 8,
    })
  })
})

describe("buildMonthGrid", () => {
  const days = (grid: ReturnType<typeof buildMonthGrid>) =>
    grid.map((week) =>
      week.map((cell) => (cell.inMonth ? cell.date.day : `(${cell.date.day})`))
    )

  it("always returns 6 weeks of 7 days", () => {
    const grid = buildMonthGrid({ year: 2026, month: 2 }, 1)
    expect(grid).toHaveLength(6)
    for (const week of grid) expect(week).toHaveLength(7)
  })

  it("starts weeks on Monday", () => {
    const grid = days(buildMonthGrid({ year: 2024, month: 12 }, 1))
    expect(grid[0]).toEqual(["(25)", "(26)", "(27)", "(28)", "(29)", "(30)", 1])
    expect(grid[5]).toEqual([30, 31, "(1)", "(2)", "(3)", "(4)", "(5)"])
  })

  it("starts weeks on Sunday", () => {
    const grid = days(buildMonthGrid({ year: 2024, month: 12 }, 0))
    expect(grid[0]).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it("fills all 6 rows with the month when it needs them", () => {
    const grid = buildMonthGrid({ year: 2024, month: 12 }, 1)
    expect(grid[5]?.filter((cell) => cell.inMonth)).toHaveLength(2)
  })

  it("lays out a leap-year February", () => {
    const inMonth = buildMonthGrid({ year: 2024, month: 2 }, 1)
      .flat()
      .filter((cell) => cell.inMonth)
    expect(inMonth.at(-1)?.date).toEqual({ year: 2024, month: 2, day: 29 })
  })
})

describe("labels", () => {
  it("orders the weekday header by week start", () => {
    expect(
      weekdayHeader(1)
        .map((d) => d.short)
        .join("")
    ).toBe("MTWTFSS")
    expect(
      weekdayHeader(0)
        .map((d) => d.short)
        .join("")
    ).toBe("SMTWTFS")
    expect(weekdayHeader(1)[0]?.name).toBe("Monday")
  })

  it("formats dates for people", () => {
    const date = { year: 2024, month: 12, day: 7 }
    expect(formatFullDate(date)).toBe("Saturday, 7 December 2024")
    expect(formatShortDate(date)).toBe("7 Dec 2024")
    expect(formatMonthYear(date)).toBe("December 2024")
  })

  it("names a day with its state", () => {
    const date = { year: 2024, month: 12, day: 7 }
    expect(
      dayAccessibleName(date, { today: true, selected: true, disabled: false })
    ).toBe("Saturday, 7 December 2024, today, selected")
    expect(
      dayAccessibleName(date, { today: false, selected: false, disabled: true })
    ).toBe("Saturday, 7 December 2024, unavailable")
  })
})

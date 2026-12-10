import { describe, expect, it } from "vitest"

import {
  HOLIDAY_CATEGORIES,
  createHolidayCalendarSchema,
  createHolidaySchema,
  holidayFormSchema,
  listHolidaysQuerySchema,
  selectRestrictedHolidaySchema,
  toHolidayCode,
  updateWorkCalendarPolicySchema,
} from "./index"

describe("holiday contracts", () => {
  it("generates normalized holiday codes", () => {
    expect(toHolidayCode("Diwali / Deepavali", 2026)).toBe(
      "DIWALI_DEEPAVALI_2026"
    )
    expect(toHolidayCode("Republic Day", 2026)).toBe("REPUBLIC_DAY_2026")
  })

  it("validates createHolidaySchema with pure ISO date and minimal fields", () => {
    const parsed = createHolidaySchema.safeParse({
      calendarId: "00000000-0000-4000-8000-000000000010",
      name: "  Diwali  ",
      date: "2026-11-08",
      category: "Festival",
      reason: "  Celebration of lights  ",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.name).toBe("Diwali")
      expect(parsed.data.category).toBe("Festival")
      expect(parsed.data.duration).toBe("FULL_DAY")
      expect(parsed.data.isOptional).toBe(false)
      expect(parsed.data.notifyEmployees).toBe(true)
    }
  })

  it("rejects invalid dates and short reasons in createHolidaySchema", () => {
    expect(
      createHolidaySchema.safeParse({
        calendarId: "00000000-0000-4000-8000-000000000010",
        name: "Diwali",
        date: "2026-02-30",
        category: "Festival",
        reason: "Festival of lights",
      }).success
    ).toBe(false)

    expect(
      createHolidaySchema.safeParse({
        calendarId: "00000000-0000-4000-8000-000000000010",
        name: "Diwali",
        date: "2026-11-08",
        category: "Festival",
        reason: "ok",
      }).success
    ).toBe(false)
  })

  it("validates updateWorkCalendarPolicySchema", () => {
    expect(
      updateWorkCalendarPolicySchema.safeParse({
        weeklyOffDays: [0],
        alternateSaturdaysOff: [2, 4],
        restrictedHolidayQuota: 2,
        allowWeekendSubstitution: false,
        payrollLockedUntilDate: "2026-10-31",
      }).success
    ).toBe(true)

    expect(
      updateWorkCalendarPolicySchema.safeParse({
        weeklyOffDays: [0],
        alternateSaturdaysOff: [6],
        restrictedHolidayQuota: 2,
        allowWeekendSubstitution: false,
        payrollLockedUntilDate: null,
      }).success
    ).toBe(false)
  })

  it("validates calendar creation, restricted selection, and holiday form", () => {
    expect(
      createHolidayCalendarSchema.safeParse({
        name: "India National Calendar",
        year: 2026,
        isDefault: true,
      }).success
    ).toBe(true)

    expect(
      selectRestrictedHolidaySchema.safeParse({
        holidayId: "00000000-0000-4000-8000-000000000011",
      }).success
    ).toBe(true)

    expect(
      holidayFormSchema.safeParse({
        name: "Holi",
        date: "2026-03-04",
        category: "Festival",
        reason: "Festival of colors",
        isOptional: false,
        notifyEmployees: true,
      }).success
    ).toBe(true)

    for (const category of HOLIDAY_CATEGORIES) {
      expect(
        holidayFormSchema.safeParse({
          name: "Holi",
          date: "2026-03-04",
          category,
          reason: "Festival of colors",
          isOptional: false,
          notifyEmployees: true,
        }).success
      ).toBe(true)
    }

    expect(
      createHolidaySchema.safeParse({
        calendarId: "00000000-0000-4000-8000-000000000010",
        name: "Custom Holiday",
        date: "2026-11-08",
        category: "Custom Arbitrary Category",
        reason: "Not a valid enum value",
      }).success
    ).toBe(false)

    expect(
      holidayFormSchema.safeParse({
        name: "Holi",
        date: "2026-03-04",
        category: "Custom Arbitrary Category",
        reason: "Festival of colors",
        isOptional: false,
        notifyEmployees: true,
      }).success
    ).toBe(false)

    const parsedSearch = listHolidaysQuerySchema.safeParse({
      search: "  diwali  ",
    })
    expect(parsedSearch.success).toBe(true)
    if (parsedSearch.success) {
      expect(parsedSearch.data.search).toBe("diwali")
    }
  })
})

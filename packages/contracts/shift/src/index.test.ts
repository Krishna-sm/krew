import { describe, expect, it } from "vitest"

import {
  bulkScheduleUpdateInputSchema,
  dayOverrideInputSchema,
  resolvedDayScheduleSchema,
  weeklyScheduleDayInputSchema,
  weeklyScheduleInputSchema,
} from "./index"

describe("weeklyScheduleDayInputSchema", () => {
  it("accepts a valid working day with start and end times", () => {
    const parsed = weeklyScheduleDayInputSchema.safeParse({
      dayOfWeek: 1,
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30:00",
      endTime: "18:30:00",
      graceMinutes: 15,
      alternateSaturdaysOff: [],
    })
    expect(parsed.success).toBe(true)
  })

  it("accepts a valid off day without start and end times", () => {
    const parsed = weeklyScheduleDayInputSchema.safeParse({
      dayOfWeek: 0,
      isWorkingDay: false,
      workMode: "IN_OFFICE",
      graceMinutes: 0,
      alternateSaturdaysOff: [],
    })
    expect(parsed.success).toBe(true)
  })

  it("rejects working day without start or end time", () => {
    const parsed = weeklyScheduleDayInputSchema.safeParse({
      dayOfWeek: 1,
      isWorkingDay: true,
      workMode: "IN_OFFICE",
    })
    expect(parsed.success).toBe(false)
  })
})

describe("weeklyScheduleInputSchema", () => {
  const valid7Days = [
    { dayOfWeek: 0, isWorkingDay: false, workMode: "IN_OFFICE" },
    {
      dayOfWeek: 1,
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30",
      endTime: "18:30",
    },
    {
      dayOfWeek: 2,
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30",
      endTime: "18:30",
    },
    {
      dayOfWeek: 3,
      isWorkingDay: true,
      workMode: "REMOTE_WFH",
      startTime: "09:30",
      endTime: "18:30",
    },
    {
      dayOfWeek: 4,
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30",
      endTime: "18:30",
    },
    {
      dayOfWeek: 5,
      isWorkingDay: true,
      workMode: "REMOTE_WFH",
      startTime: "09:30",
      endTime: "18:30",
    },
    {
      dayOfWeek: 6,
      isWorkingDay: false,
      workMode: "IN_OFFICE",
      alternateSaturdaysOff: [2, 4],
    },
  ]

  it("accepts 7 distinct days covering 0 to 6", () => {
    const parsed = weeklyScheduleInputSchema.safeParse({ days: valid7Days })
    expect(parsed.success).toBe(true)
  })

  it("rejects when fewer than 7 days are provided", () => {
    const parsed = weeklyScheduleInputSchema.safeParse({
      days: valid7Days.slice(0, 6),
    })
    expect(parsed.success).toBe(false)
  })

  it("rejects duplicate days of the week", () => {
    const duplicateDays = [...valid7Days.slice(0, 6), { ...valid7Days[0] }]
    const parsed = weeklyScheduleInputSchema.safeParse({ days: duplicateDays })
    expect(parsed.success).toBe(false)
  })
})

describe("dayOverrideInputSchema", () => {
  it("accepts valid override with mandatory reason", () => {
    const parsed = dayOverrideInputSchema.safeParse({
      date: "2026-11-15",
      isOff: false,
      overrideWorkMode: "IN_OFFICE",
      overrideStartTime: "10:00",
      overrideEndTime: "19:00",
      reason: "Urgent deployment support",
    })
    expect(parsed.success).toBe(true)
  })

  it("rejects override with empty or short reason (<3 chars)", () => {
    const parsed = dayOverrideInputSchema.safeParse({
      date: "2026-11-15",
      isOff: false,
      reason: "ab",
    })
    expect(parsed.success).toBe(false)
  })

  it("rejects invalid date format", () => {
    const parsed = dayOverrideInputSchema.safeParse({
      date: "15-11-2026",
      isOff: false,
      reason: "Valid reason here",
    })
    expect(parsed.success).toBe(false)
  })
})

describe("bulkScheduleUpdateInputSchema", () => {
  it("accepts valid bulk update with userIds and timing", () => {
    const parsed = bulkScheduleUpdateInputSchema.safeParse({
      userIds: ["a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"],
      timing: {
        startTime: "10:00",
        endTime: "19:00",
        graceMinutes: 15,
      },
    })
    expect(parsed.success).toBe(true)
  })

  it("rejects bulk update without any update fields", () => {
    const parsed = bulkScheduleUpdateInputSchema.safeParse({
      userIds: ["a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"],
    })
    expect(parsed.success).toBe(false)
  })
})

describe("resolvedDayScheduleSchema", () => {
  it("validates a full resolved day object", () => {
    const parsed = resolvedDayScheduleSchema.safeParse({
      date: "2026-11-14",
      dayOfWeek: 6,
      isWorkingDay: false,
      workMode: "IN_OFFICE",
      startTime: null,
      endTime: null,
      graceMinutes: 0,
      dayType: "WEEK_OFF",
      isOverridden: false,
    })
    expect(parsed.success).toBe(true)
  })
})

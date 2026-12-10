import type {
  BulkScheduleUpdateInput,
  DayOverrideInput,
  WeeklyScheduleDayInput,
} from "@krew/contracts-shift"
import { NotFoundError, ValidationError } from "@krew/infra/errors"
import { beforeEach, describe, expect, it } from "vitest"

import type {
  EmployeeDayOverrideRecord,
  EmployeeWeeklyScheduleRecord,
  IShiftRepository,
} from "../repositories/shift-repository"
import { ShiftService } from "./shift-service"

class MockShiftRepository implements IShiftRepository {
  public weeklySchedules = new Map<string, EmployeeWeeklyScheduleRecord[]>()
  public dayOverrides = new Map<string, EmployeeDayOverrideRecord>()
  public existingUsers = new Set<string>()

  async userExists(userId: string): Promise<boolean> {
    return this.existingUsers.has(userId)
  }

  async findWeeklyScheduleByUserId(
    userId: string
  ): Promise<EmployeeWeeklyScheduleRecord[]> {
    return this.weeklySchedules.get(userId) ?? []
  }

  async upsertWeeklySchedule(
    userId: string,
    days: WeeklyScheduleDayInput[]
  ): Promise<EmployeeWeeklyScheduleRecord[]> {
    const records: EmployeeWeeklyScheduleRecord[] = days.map((d) => ({
      id: `sched-${userId}-${d.dayOfWeek}`,
      userId,
      dayOfWeek: d.dayOfWeek,
      isWorkingDay: d.isWorkingDay,
      workMode: d.workMode,
      startTime: d.startTime ?? null,
      endTime: d.endTime ?? null,
      graceMinutes: d.graceMinutes,
      alternateSaturdaysOff: d.alternateSaturdaysOff,
    }))
    this.weeklySchedules.set(userId, records)
    return records
  }

  async findDayOverride(
    userId: string,
    date: string
  ): Promise<EmployeeDayOverrideRecord | null> {
    const key = `${userId}:${date}`
    return this.dayOverrides.get(key) ?? null
  }

  async findDayOverridesByMonth(
    userId: string,
    year: number,
    month: number
  ): Promise<EmployeeDayOverrideRecord[]> {
    const prefix = `${year}-${String(month).padStart(2, "0")}`
    const result: EmployeeDayOverrideRecord[] = []
    for (const [key, record] of this.dayOverrides.entries()) {
      if (key.startsWith(`${userId}:${prefix}`)) {
        result.push(record)
      }
    }
    return result
  }

  async upsertDayOverride(
    userId: string,
    actorUserId: string,
    input: DayOverrideInput
  ): Promise<EmployeeDayOverrideRecord> {
    const key = `${userId}:${input.date}`
    const record: EmployeeDayOverrideRecord = {
      id: `override-${userId}-${input.date}`,
      userId,
      date: input.date,
      isOff: input.isOff,
      overrideWorkMode: input.overrideWorkMode ?? null,
      overrideStartTime: input.overrideStartTime ?? null,
      overrideEndTime: input.overrideEndTime ?? null,
      reason: input.reason,
      changedByUserId: actorUserId,
      createdAt: new Date(),
    }
    this.dayOverrides.set(key, record)
    return record
  }

  async deleteDayOverride(userId: string, date: string): Promise<boolean> {
    const key = `${userId}:${date}`
    return this.dayOverrides.delete(key)
  }

  async bulkUpdateSchedules(
    input: BulkScheduleUpdateInput
  ): Promise<{ updatedCount: number }> {
    for (const userId of input.userIds) {
      if (input.days) {
        await this.upsertWeeklySchedule(userId, input.days)
      }
    }
    return { updatedCount: input.userIds.length }
  }
}

describe("ShiftService domain logic & test cases (Issue #237)", () => {
  let repo: MockShiftRepository
  let service: ShiftService
  const userId = "00000000-0000-0000-0000-000000000001"
  const adminId = "00000000-0000-0000-0000-000000000099"

  beforeEach(() => {
    repo = new MockShiftRepository()
    repo.existingUsers.add(userId)
    repo.existingUsers.add(adminId)
    service = new ShiftService(repo)
  })

  it("Test 1: Base Schedule Resolution — Mon-Fri IN_OFFICE (09:30-18:30) and Sat-Sun Off", async () => {
    // 2026-11-11 is a Wednesday
    const resolved = await service.resolveEmployeeDay(userId, "2026-11-11")

    expect(resolved.isWorkingDay).toBe(true)
    expect(resolved.workMode).toBe("IN_OFFICE")
    expect(resolved.dayType).toBe("WORKING_DAY")
    expect(resolved.startTime).toBe("09:30:00")
    expect(resolved.endTime).toBe("18:30:00")
    expect(resolved.isOverridden).toBe(false)
  })

  it("Test 2: Hybrid WFH Resolution — Wednesday configured as REMOTE_WFH", async () => {
    const customDays: WeeklyScheduleDayInput[] = [
      {
        dayOfWeek: 0,
        isWorkingDay: false,
        workMode: "IN_OFFICE",
        graceMinutes: 0,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 1,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 2,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 3,
        isWorkingDay: true,
        workMode: "REMOTE_WFH",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 4,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 5,
        isWorkingDay: true,
        workMode: "REMOTE_WFH",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 6,
        isWorkingDay: false,
        workMode: "IN_OFFICE",
        graceMinutes: 0,
        alternateSaturdaysOff: [],
      },
    ]

    await service.updateWeeklySchedule(userId, { days: customDays })

    // 2026-11-11 is a Wednesday
    const resolved = await service.resolveEmployeeDay(userId, "2026-11-11")
    expect(resolved.isWorkingDay).toBe(true)
    expect(resolved.workMode).toBe("REMOTE_WFH")
    expect(resolved.dayType).toBe("WORKING_DAY")
  })

  it("Test 3: Alternate Saturday Calculation — alternateSaturdaysOff: [2, 4]", async () => {
    // Configure Saturday as working day, but 2nd and 4th Saturday as off
    const daysWithSat: WeeklyScheduleDayInput[] = [
      {
        dayOfWeek: 0,
        isWorkingDay: false,
        workMode: "IN_OFFICE",
        graceMinutes: 0,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 1,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 2,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 3,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 4,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 5,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "09:30:00",
        endTime: "18:30:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 6,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "10:00:00",
        endTime: "17:00:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [2, 4],
      },
    ]

    await service.updateWeeklySchedule(userId, { days: daysWithSat })

    // November 2026 Saturdays:
    // Nov 7 = 1st Saturday -> Working
    const sat1 = await service.resolveEmployeeDay(userId, "2026-11-07")
    expect(sat1.isWorkingDay).toBe(true)
    expect(sat1.dayType).toBe("WORKING_DAY")

    // Nov 14 = 2nd Saturday -> Week-Off
    const sat2 = await service.resolveEmployeeDay(userId, "2026-11-14")
    expect(sat2.isWorkingDay).toBe(false)
    expect(sat2.dayType).toBe("WEEK_OFF")

    // Nov 21 = 3rd Saturday -> Working
    const sat3 = await service.resolveEmployeeDay(userId, "2026-11-21")
    expect(sat3.isWorkingDay).toBe(true)
    expect(sat3.dayType).toBe("WORKING_DAY")

    // Nov 28 = 4th Saturday -> Week-Off
    const sat4 = await service.resolveEmployeeDay(userId, "2026-11-28")
    expect(sat4.isWorkingDay).toBe(false)
    expect(sat4.dayType).toBe("WEEK_OFF")
  })

  it("Test 4: Single-Day Override Precedence — Sunday week-off overridden to working day", async () => {
    // 2026-11-15 is a Sunday (normally WEEK_OFF)
    const baseSunday = await service.resolveEmployeeDay(userId, "2026-11-15")
    expect(baseSunday.dayType).toBe("WEEK_OFF")
    expect(baseSunday.isWorkingDay).toBe(false)

    // Admin sets override
    await service.setDayOverride(userId, adminId, {
      date: "2026-11-15",
      isOff: false,
      overrideWorkMode: "IN_OFFICE",
      overrideStartTime: "10:00:00",
      overrideEndTime: "18:00:00",
      reason: "Release Deployment",
    })

    const overriddenSunday = await service.resolveEmployeeDay(
      userId,
      "2026-11-15"
    )
    expect(overriddenSunday.isWorkingDay).toBe(true)
    expect(overriddenSunday.dayType).toBe("WORKING_DAY")
    expect(overriddenSunday.isOverridden).toBe(true)
    expect(overriddenSunday.overrideReason).toBe("Release Deployment")
    expect(overriddenSunday.startTime).toBe("10:00:00")
  })

  it("Test 5: Holiday Precedence — Company Holiday overrides scheduled working day, and Day Override wins over Holiday", async () => {
    const holidayService = new ShiftService(repo, {
      async findActiveHolidayForUserDate(_uid, date) {
        if (date === "2026-01-26") {
          return {
            holidayId: "00000000-0000-4000-8000-000000000777",
            name: "Republic Day",
            category: "National Statutory",
            reason: "Constitution of India adoption day",
            isOptional: false,
          }
        }
        return null
      },
    })

    // 2026-01-26 is a Monday (normally working day)
    const holidayDay = await holidayService.resolveEmployeeDay(
      userId,
      "2026-01-26"
    )
    expect(holidayDay.dayType).toBe("HOLIDAY")
    expect(holidayDay.isWorkingDay).toBe(false)
    expect(holidayDay.holidayName).toBe("Republic Day")
    expect(holidayDay.holidayReason).toBe("Constitution of India adoption day")
    expect(holidayDay.overrideReason).toBe(
      "Republic Day — Constitution of India adoption day"
    )

    // Priority 1: Individual Day Override supersedes Holiday
    await holidayService.setDayOverride(userId, adminId, {
      date: "2026-01-26",
      isOff: false,
      overrideWorkMode: "REMOTE_WFH",
      overrideStartTime: "10:00:00",
      overrideEndTime: "18:00:00",
      reason: "On-call holiday release",
    })

    const overriddenHoliday = await holidayService.resolveEmployeeDay(
      userId,
      "2026-01-26"
    )
    expect(overriddenHoliday.dayType).toBe("WORKING_DAY")
    expect(overriddenHoliday.isWorkingDay).toBe(true)
    expect(overriddenHoliday.isOverridden).toBe(true)
    expect(overriddenHoliday.overrideReason).toBe("On-call holiday release")
  })

  it("Test 6: Mandatory Override Reason — throws ValidationError if reason is empty or <3 chars", async () => {
    await expect(
      service.setDayOverride(userId, adminId, {
        date: "2026-11-15",
        isOff: true,
        reason: "no",
      })
    ).rejects.toThrowError(ValidationError)
  })

  it("Test 7: Calendar Month Endpoint — returns exactly 30 resolved days for November 2026", async () => {
    const calendar = await service.getEmployeeCalendar(userId, "2026-11")
    expect(calendar.length).toBe(30)
    expect(calendar[0]?.date).toBe("2026-11-01")
    expect(calendar[29]?.date).toBe("2026-11-30")
  })

  it("Test 8: NotFoundError thrown when employee does not exist", async () => {
    await expect(
      service.getWeeklySchedule("00000000-0000-0000-0000-000000000999")
    ).rejects.toThrowError(NotFoundError)
  })
})

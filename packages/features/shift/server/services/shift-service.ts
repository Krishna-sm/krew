import type {
  BulkScheduleUpdateInput,
  DayOverrideInput,
  ResolvedDaySchedule,
  WeeklyScheduleDayInput,
  WeeklyScheduleInput,
  WorkMode,
} from "@krew/contracts-shift"
import {
  getDayOfWeek,
  getDaysInMonth,
  getNthWeekdayOccurrence,
  toIsoDate,
  toIsoTime,
  toYearMonth,
  type DayOfWeek,
} from "@krew/infra/date"
import { NotFoundError, ValidationError } from "@krew/infra/errors"

import type { IShiftRepository } from "../repositories/shift-repository"

// Standard default Indian company holidays for test & production safety
const COMPANY_HOLIDAYS: Record<string, string> = {
  "2026-01-26": "Republic Day",
  "2026-08-15": "Independence Day",
  "2026-10-02": "Gandhi Jayanti",
  "2026-11-08": "Diwali",
}

export function getDefaultWeeklySchedule(): WeeklyScheduleDayInput[] {
  return [
    {
      dayOfWeek: 0, // Sunday
      isWorkingDay: false,
      workMode: "IN_OFFICE",
      startTime: null,
      endTime: null,
      graceMinutes: 0,
      alternateSaturdaysOff: [],
    },
    {
      dayOfWeek: 1, // Monday
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30:00",
      endTime: "18:30:00",
      graceMinutes: 15,
      alternateSaturdaysOff: [],
    },
    {
      dayOfWeek: 2, // Tuesday
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30:00",
      endTime: "18:30:00",
      graceMinutes: 15,
      alternateSaturdaysOff: [],
    },
    {
      dayOfWeek: 3, // Wednesday
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30:00",
      endTime: "18:30:00",
      graceMinutes: 15,
      alternateSaturdaysOff: [],
    },
    {
      dayOfWeek: 4, // Thursday
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30:00",
      endTime: "18:30:00",
      graceMinutes: 15,
      alternateSaturdaysOff: [],
    },
    {
      dayOfWeek: 5, // Friday
      isWorkingDay: true,
      workMode: "IN_OFFICE",
      startTime: "09:30:00",
      endTime: "18:30:00",
      graceMinutes: 15,
      alternateSaturdaysOff: [],
    },
    {
      dayOfWeek: 6, // Saturday
      isWorkingDay: false,
      workMode: "IN_OFFICE",
      startTime: null,
      endTime: null,
      graceMinutes: 0,
      alternateSaturdaysOff: [],
    },
  ]
}

export class ShiftService {
  constructor(private readonly repo: IShiftRepository) {}

  private async ensureUserExists(userId: string) {
    const exists = await this.repo.userExists(userId)
    if (!exists) {
      throw new NotFoundError(
        "EMPLOYEE_NOT_FOUND",
        `Employee with ID "${userId}" was not found`,
        { userId }
      )
    }
  }

  async getWeeklySchedule(userId: string): Promise<WeeklyScheduleDayInput[]> {
    await this.ensureUserExists(userId)
    const rows = await this.repo.findWeeklyScheduleByUserId(userId)
    if (rows.length === 7) {
      return rows.map((r) => ({
        dayOfWeek: r.dayOfWeek as DayOfWeek,
        isWorkingDay: r.isWorkingDay,
        workMode: r.workMode as WorkMode,
        startTime: r.startTime ? toIsoTime(r.startTime) : null,
        endTime: r.endTime ? toIsoTime(r.endTime) : null,
        graceMinutes: r.graceMinutes,
        alternateSaturdaysOff: r.alternateSaturdaysOff ?? [],
      }))
    }
    return getDefaultWeeklySchedule()
  }

  async updateWeeklySchedule(
    userId: string,
    input: WeeklyScheduleInput
  ): Promise<WeeklyScheduleDayInput[]> {
    await this.ensureUserExists(userId)
    const rows = await this.repo.upsertWeeklySchedule(userId, input.days)
    return rows.map((r) => ({
      dayOfWeek: r.dayOfWeek as DayOfWeek,
      isWorkingDay: r.isWorkingDay,
      workMode: r.workMode as WorkMode,
      startTime: r.startTime ? toIsoTime(r.startTime) : null,
      endTime: r.endTime ? toIsoTime(r.endTime) : null,
      graceMinutes: r.graceMinutes,
      alternateSaturdaysOff: r.alternateSaturdaysOff ?? [],
    }))
  }

  async setDayOverride(
    userId: string,
    actorUserId: string,
    input: DayOverrideInput
  ) {
    await this.ensureUserExists(userId)
    if (!input.reason || input.reason.trim().length < 3) {
      throw new ValidationError(
        "INVALID_REASON",
        "Override reason must be at least 3 characters",
        { reason: input.reason }
      )
    }

    return this.repo.upsertDayOverride(userId, actorUserId, input)
  }

  async deleteDayOverride(userId: string, date: string): Promise<boolean> {
    await this.ensureUserExists(userId)
    return this.repo.deleteDayOverride(userId, date)
  }

  async resolveEmployeeDay(
    userId: string,
    dateStr: string
  ): Promise<ResolvedDaySchedule> {
    const isoDate = toIsoDate(dateStr)
    const dayOfWeek = getDayOfWeek(isoDate)
    const weekOccurrence = getNthWeekdayOccurrence(isoDate)

    // 1. Priority 1: Gazetted Company Holiday
    if (COMPANY_HOLIDAYS[isoDate]) {
      return {
        date: isoDate,
        dayOfWeek,
        isWorkingDay: false,
        workMode: "IN_OFFICE",
        startTime: null,
        endTime: null,
        graceMinutes: 0,
        dayType: "HOLIDAY",
        isOverridden: false,
        overrideReason: COMPANY_HOLIDAYS[isoDate],
      }
    }

    // 2. Priority 2: Single-Day Override
    const override = await this.repo.findDayOverride(userId, isoDate)
    const scheduleDays = await this.getWeeklySchedule(userId)
    const baseDay = scheduleDays.find((d) => d.dayOfWeek === dayOfWeek)!

    if (override) {
      if (override.isOff) {
        return {
          date: isoDate,
          dayOfWeek,
          isWorkingDay: false,
          workMode: (override.overrideWorkMode as WorkMode) ?? baseDay.workMode,
          startTime: null,
          endTime: null,
          graceMinutes: 0,
          dayType: "WEEK_OFF",
          isOverridden: true,
          overrideReason: override.reason,
        }
      }

      return {
        date: isoDate,
        dayOfWeek,
        isWorkingDay: true,
        workMode: (override.overrideWorkMode as WorkMode) ?? baseDay.workMode,
        startTime: override.overrideStartTime
          ? toIsoTime(override.overrideStartTime)
          : baseDay.startTime
            ? toIsoTime(baseDay.startTime)
            : null,
        endTime: override.overrideEndTime
          ? toIsoTime(override.overrideEndTime)
          : baseDay.endTime
            ? toIsoTime(baseDay.endTime)
            : null,
        graceMinutes: baseDay.graceMinutes,
        dayType: "WORKING_DAY",
        isOverridden: true,
        overrideReason: override.reason,
      }
    }

    // 3. Priority 3: Base 7-Day Pattern (with Alternate Saturday calculation)
    if (
      dayOfWeek === 6 &&
      baseDay.alternateSaturdaysOff?.includes(weekOccurrence)
    ) {
      return {
        date: isoDate,
        dayOfWeek,
        isWorkingDay: false,
        workMode: baseDay.workMode,
        startTime: null,
        endTime: null,
        graceMinutes: 0,
        dayType: "WEEK_OFF",
        isOverridden: false,
      }
    }

    if (!baseDay.isWorkingDay) {
      return {
        date: isoDate,
        dayOfWeek,
        isWorkingDay: false,
        workMode: baseDay.workMode,
        startTime: null,
        endTime: null,
        graceMinutes: 0,
        dayType: "WEEK_OFF",
        isOverridden: false,
      }
    }

    return {
      date: isoDate,
      dayOfWeek,
      isWorkingDay: true,
      workMode: baseDay.workMode,
      startTime: baseDay.startTime ? toIsoTime(baseDay.startTime) : null,
      endTime: baseDay.endTime ? toIsoTime(baseDay.endTime) : null,
      graceMinutes: baseDay.graceMinutes,
      dayType: "WORKING_DAY",
      isOverridden: false,
    }
  }

  async getEmployeeCalendar(
    userId: string,
    monthStr: string
  ): Promise<ResolvedDaySchedule[]> {
    await this.ensureUserExists(userId)
    const safeMonth = toYearMonth(monthStr)
    const dates = getDaysInMonth(safeMonth)
    const days: ResolvedDaySchedule[] = []

    for (const dateStr of dates) {
      const resolved = await this.resolveEmployeeDay(userId, dateStr)
      days.push(resolved)
    }

    return days
  }

  async bulkUpdateSchedules(input: BulkScheduleUpdateInput) {
    for (const userId of input.userIds) {
      await this.ensureUserExists(userId)
    }
    return this.repo.bulkUpdateSchedules(input)
  }
}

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
  type IsoDateString,
  type WeekdayOccurrence,
} from "@krew/infra/date"
import { NotFoundError, ValidationError } from "@krew/infra/errors"

import type { IShiftRepository } from "../repositories/shift-repository"

export interface ShiftHolidayMatch {
  holidayId: string
  name: string
  category: string
  reason: string
  isOptional: boolean
}

export interface IShiftHolidayProvider {
  findActiveHolidayForUserDate(
    userId: string,
    date: IsoDateString
  ): Promise<ShiftHolidayMatch | null>
}

export interface IShiftWorkPolicyProvider {
  getWorkCalendarPolicy(): Promise<{
    weeklyOffDays: DayOfWeek[]
    alternateSaturdaysOff: WeekdayOccurrence[]
  }>
}

export function getDefaultWeeklySchedule(policy?: {
  weeklyOffDays: DayOfWeek[]
  alternateSaturdaysOff: WeekdayOccurrence[]
}): WeeklyScheduleDayInput[] {
  const offDays = new Set<DayOfWeek>(policy?.weeklyOffDays ?? [0, 6])
  const altSats = policy?.alternateSaturdaysOff ?? []
  const allDays: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6]

  return allDays.map((dayOfWeek) => {
    const isWorkingDay = !offDays.has(dayOfWeek)
    return {
      dayOfWeek,
      isWorkingDay,
      workMode: "IN_OFFICE",
      startTime: isWorkingDay ? "09:30:00" : null,
      endTime: isWorkingDay ? "18:30:00" : null,
      graceMinutes: isWorkingDay ? 15 : 0,
      alternateSaturdaysOff: dayOfWeek === 6 ? altSats : [],
    }
  })
}

export class ShiftService {
  constructor(
    private readonly repo: IShiftRepository,
    private readonly holidayProvider?: IShiftHolidayProvider,
    private readonly workPolicyProvider?: IShiftWorkPolicyProvider
  ) {}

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
    const policy = this.workPolicyProvider
      ? await this.workPolicyProvider.getWorkCalendarPolicy()
      : undefined
    return getDefaultWeeklySchedule(policy)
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

    // 1. Priority 1: Single-Day Override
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

    // 2. Priority 2: Approved Employee Leave (reserved hook for upcoming leave module)

    // 3. Priority 3: Company Holiday / Selected Restricted Holiday
    const activeHoliday = this.holidayProvider
      ? await this.holidayProvider.findActiveHolidayForUserDate(userId, isoDate)
      : null

    if (activeHoliday) {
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
        overrideReason: `${activeHoliday.name} — ${activeHoliday.reason}`,
        holidayId: activeHoliday.holidayId,
        holidayName: activeHoliday.name,
        holidayCategory: activeHoliday.category,
        holidayReason: activeHoliday.reason,
        isOptionalHoliday: activeHoliday.isOptional,
      }
    }

    // 4. Priority 4: Base 7-Day Pattern (with Alternate Saturday calculation)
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

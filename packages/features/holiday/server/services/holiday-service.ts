import {
  HOLIDAY_DURATION_FULL_DAY,
  toHolidayCode,
  type CloneHolidaysResponse,
  type CreateHolidayCalendarOutput,
  type CreateHolidayOutput,
  type DeleteHolidayResponse,
  type HolidayCalendar,
  type HolidayCategory,
  type HolidayResponse,
  type ListHolidayCalendarsQuery,
  type ListHolidaysQuery,
  type RestrictedHolidayPoolResponse,
  type RestrictedHolidaySelectionResponse,
  type UpcomingHoliday,
  type UpdateHolidayOutput,
  type UpdateWorkCalendarPolicyOutput,
  type WorkCalendarPolicy,
} from "@krew/contracts-holiday"
import {
  addDays,
  createDateOnly,
  diffInDays,
  getDayOfWeek,
  getNthWeekdayOccurrence,
  localToday,
  parseIsoDate,
  type IsoDateString,
} from "@krew/infra/date"
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@krew/infra/errors"

import type {
  HolidayRecord,
  IHolidayRepository,
  WorkCalendarPolicyRecord,
} from "../repositories/holiday-repository"

export interface IHolidayChangeHook {
  onHolidayDeclared?(event: {
    holidayId: string
    date: IsoDateString
    isOptional: boolean
  }): Promise<void>
}

export interface ResolvedHolidayForDay {
  holidayId: string
  name: string
  category: HolidayCategory
  reason: string
  isOptional: boolean
  isSubstituted: boolean
  originalDate: IsoDateString
}

export function isWeeklyOffDate(
  date: IsoDateString,
  policy: Pick<
    WorkCalendarPolicyRecord,
    "weeklyOffDays" | "alternateSaturdaysOff"
  >
): boolean {
  const dayOfWeek = getDayOfWeek(date)
  if (policy.weeklyOffDays.includes(dayOfWeek)) {
    return true
  }
  if (
    dayOfWeek === 6 &&
    policy.alternateSaturdaysOff.includes(getNthWeekdayOccurrence(date))
  ) {
    return true
  }
  return false
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function remapDateToYear(
  sourceDate: IsoDateString,
  targetYear: number
): IsoDateString {
  const parsed = parseIsoDate(sourceDate)
  const month = parsed.getUTCMonth() + 1
  let day = parsed.getUTCDate()
  if (month === 2 && day === 29 && !isLeapYear(targetYear)) {
    day = 28
  }
  return createDateOnly(targetYear, month, day)
}

function findNextWorkingSubstituteDate(
  date: IsoDateString,
  policy: WorkCalendarPolicyRecord
): IsoDateString | null {
  if (!policy.allowWeekendSubstitution || !isWeeklyOffDate(date, policy)) {
    return null
  }
  for (let offset = 1; offset <= 7; offset += 1) {
    const candidate = addDays(date, offset)
    if (!isWeeklyOffDate(candidate, policy)) {
      return candidate
    }
  }
  return null
}

export class HolidayService {
  constructor(
    private readonly repo: IHolidayRepository,
    private readonly changeHook?: IHolidayChangeHook
  ) {}

  private assertDateNotLocked(
    date: IsoDateString,
    policy: WorkCalendarPolicyRecord
  ) {
    if (
      policy.payrollLockedUntilDate &&
      date <= policy.payrollLockedUntilDate
    ) {
      throw new ConflictError(
        "CALENDAR_PERIOD_LOCKED",
        `Cannot modify calendar for closed payroll period through ${policy.payrollLockedUntilDate}`,
        {
          date,
          payrollLockedUntilDate: policy.payrollLockedUntilDate,
        }
      )
    }
  }

  private enrichHoliday(
    record: HolidayRecord,
    policy: WorkCalendarPolicyRecord,
    selectedIds: ReadonlySet<string>
  ): HolidayResponse {
    const dayOfWeek = getDayOfWeek(record.date)
    const isWeekendClash = isWeeklyOffDate(record.date, policy)
    const substitutedDate = !record.isOptional
      ? findNextWorkingSubstituteDate(record.date, policy)
      : null

    return {
      id: record.id,
      calendarId: record.calendarId,
      name: record.name,
      code: record.code,
      date: record.date,
      category: record.category,
      reason: record.reason,
      duration: HOLIDAY_DURATION_FULL_DAY,
      isOptional: record.isOptional,
      notifyEmployees: record.notifyEmployees,
      dayOfWeek,
      isWeekendClash,
      isSubstituted: substitutedDate !== null,
      substitutedDate,
      isSelectedByUser: selectedIds.has(record.id),
    }
  }

  async getWorkCalendarPolicy(): Promise<WorkCalendarPolicy> {
    return this.repo.getDefaultWorkCalendarPolicy()
  }

  async updateWorkCalendarPolicy(
    input: UpdateWorkCalendarPolicyOutput
  ): Promise<WorkCalendarPolicy> {
    return this.repo.updateWorkCalendarPolicy(input)
  }

  async listCalendars(
    query?: ListHolidayCalendarsQuery
  ): Promise<HolidayCalendar[]> {
    return this.repo.listCalendars(query)
  }

  async createCalendar(
    input: CreateHolidayCalendarOutput
  ): Promise<HolidayCalendar> {
    return this.repo.createCalendar(input)
  }

  private async requireCalendar(calendarId: string) {
    const calendar = await this.repo.findCalendarById(calendarId)
    if (!calendar) {
      throw new NotFoundError(
        "CALENDAR_NOT_FOUND",
        `Holiday calendar "${calendarId}" was not found`,
        { calendarId }
      )
    }
    return calendar
  }

  private async requireHoliday(id: string): Promise<HolidayRecord> {
    const existing = await this.repo.findHolidayById(id)
    if (!existing) {
      throw new NotFoundError(
        "HOLIDAY_NOT_FOUND",
        `Holiday "${id}" was not found`,
        { holidayId: id }
      )
    }
    return existing
  }

  private async assertCalendarYearAndNoDateClash(
    calendar: { id: string; year: number },
    date: IsoDateString,
    excludeHolidayId?: string
  ) {
    const dateYear = parseIsoDate(date).getUTCFullYear()
    if (dateYear !== calendar.year) {
      throw new ValidationError(
        "HOLIDAY_YEAR_MISMATCH",
        `Holiday date ${date} must belong to calendar year ${calendar.year}`,
        { date, calendarYear: calendar.year }
      )
    }

    const clash = await this.repo.findHolidayByCalendarAndDate(
      calendar.id,
      date
    )
    if (clash && clash.id !== excludeHolidayId) {
      throw new ConflictError(
        "HOLIDAY_DATE_EXISTS",
        `A holiday already exists on ${date} in this calendar`,
        { calendarId: calendar.id, date }
      )
    }
  }

  private async getSelectedIdSet(
    actorUserId: string | undefined,
    year: number
  ): Promise<ReadonlySet<string>> {
    if (!actorUserId) {
      return new Set()
    }
    return new Set(
      await this.repo.listUserSelectedHolidayIds(actorUserId, year)
    )
  }

  private async resolveYearAndQuota(
    target: HolidayRecord,
    policy: WorkCalendarPolicyRecord
  ) {
    const calendar = await this.repo.findCalendarById(target.calendarId)
    return {
      year: calendar?.year ?? parseIsoDate(target.date).getUTCFullYear(),
      quota: calendar?.restrictedHolidayQuota ?? policy.restrictedHolidayQuota,
    }
  }

  async listHolidaysByCalendar(
    calendarId: string,
    userId: string,
    query?: ListHolidaysQuery
  ): Promise<HolidayResponse[]> {
    const calendar = await this.requireCalendar(calendarId)
    const [policy, rows, selectedIds] = await Promise.all([
      this.repo.getDefaultWorkCalendarPolicy(),
      this.repo.listHolidaysByCalendar(calendarId, query),
      this.getSelectedIdSet(userId, calendar.year),
    ])
    return rows.map((row) => this.enrichHoliday(row, policy, selectedIds))
  }

  async createHoliday(
    input: CreateHolidayOutput,
    actorUserId?: string
  ): Promise<HolidayResponse> {
    const [calendar, policy] = await Promise.all([
      this.requireCalendar(input.calendarId),
      this.repo.getDefaultWorkCalendarPolicy(),
    ])

    this.assertDateNotLocked(input.date, policy)
    await this.assertCalendarYearAndNoDateClash(calendar, input.date)

    const code = input.code ?? toHolidayCode(input.name, calendar.year)
    const created = await this.repo.createHoliday({
      ...input,
      code,
    })

    if (!created.isOptional && this.changeHook?.onHolidayDeclared) {
      await this.changeHook.onHolidayDeclared({
        holidayId: created.id,
        date: created.date,
        isOptional: created.isOptional,
      })
    }

    const selectedIds = await this.getSelectedIdSet(actorUserId, calendar.year)
    return this.enrichHoliday(created, policy, selectedIds)
  }

  async updateHoliday(
    id: string,
    input: UpdateHolidayOutput,
    actorUserId?: string
  ): Promise<HolidayResponse> {
    const [existing, policy] = await Promise.all([
      this.requireHoliday(id),
      this.repo.getDefaultWorkCalendarPolicy(),
    ])
    const calendar = await this.requireCalendar(existing.calendarId)

    this.assertDateNotLocked(existing.date, policy)

    if (input.date && input.date !== existing.date) {
      this.assertDateNotLocked(input.date, policy)
      await this.assertCalendarYearAndNoDateClash(
        calendar,
        input.date,
        existing.id
      )
    }

    const updated = await this.repo.updateHoliday(id, input)
    if (!updated) {
      throw new NotFoundError(
        "HOLIDAY_NOT_FOUND",
        `Holiday "${id}" was not found`,
        { holidayId: id }
      )
    }

    if (
      existing.isOptional &&
      !updated.isOptional &&
      this.changeHook?.onHolidayDeclared
    ) {
      await this.changeHook.onHolidayDeclared({
        holidayId: updated.id,
        date: updated.date,
        isOptional: updated.isOptional,
      })
    }

    const selectedIds = await this.getSelectedIdSet(actorUserId, calendar.year)
    return this.enrichHoliday(updated, policy, selectedIds)
  }

  async deleteHoliday(id: string): Promise<DeleteHolidayResponse> {
    const [existing, policy] = await Promise.all([
      this.requireHoliday(id),
      this.repo.getDefaultWorkCalendarPolicy(),
    ])

    this.assertDateNotLocked(existing.date, policy)

    const removed = await this.repo.deleteHoliday(id)
    if (!removed) {
      throw new NotFoundError(
        "HOLIDAY_NOT_FOUND",
        `Holiday "${id}" was not found`,
        { holidayId: id }
      )
    }

    return { success: true, holidayId: id }
  }

  async cloneHolidaysFromYear(
    targetCalendarId: string,
    sourceYear: number
  ): Promise<CloneHolidaysResponse> {
    const [targetCalendar, sourceCalendar, policy] = await Promise.all([
      this.repo.findCalendarById(targetCalendarId),
      this.repo.findDefaultCalendarByYear(sourceYear),
      this.repo.getDefaultWorkCalendarPolicy(),
    ])

    if (!targetCalendar) {
      throw new NotFoundError(
        "CALENDAR_NOT_FOUND",
        `Target holiday calendar "${targetCalendarId}" was not found`,
        { calendarId: targetCalendarId }
      )
    }
    if (!sourceCalendar) {
      throw new NotFoundError(
        "SOURCE_CALENDAR_NOT_FOUND",
        `No holiday calendar found for source year ${sourceYear}`,
        { sourceYear }
      )
    }

    const sourceHolidays = await this.repo.listHolidaysByCalendar(
      sourceCalendar.id
    )
    const mappedEntries = sourceHolidays.map((h) => {
      const remappedDate = remapDateToYear(h.date, targetCalendar.year)
      this.assertDateNotLocked(remappedDate, policy)
      return {
        name: h.name,
        code: toHolidayCode(h.name, targetCalendar.year),
        date: remappedDate,
        category: h.category,
        reason: h.reason,
        duration: HOLIDAY_DURATION_FULL_DAY,
        isOptional: h.isOptional,
        notifyEmployees: h.notifyEmployees,
      }
    })

    const { createdCount, skippedCount } =
      await this.repo.cloneHolidaysToCalendar(targetCalendarId, mappedEntries)

    return {
      targetCalendarId,
      sourceYear,
      targetYear: targetCalendar.year,
      createdCount,
      skippedCount,
    }
  }

  async getUpcomingHolidays(
    userId: string,
    limit = 5,
    fromDate: IsoDateString = localToday()
  ): Promise<UpcomingHoliday[]> {
    const currentYear = parseIsoDate(fromDate).getUTCFullYear()
    const [policy, currentCal, nextCal] = await Promise.all([
      this.repo.getDefaultWorkCalendarPolicy(),
      this.repo.findDefaultCalendarByYear(currentYear),
      this.repo.findDefaultCalendarByYear(currentYear + 1),
    ])

    const [currentHolidays, nextHolidays, currentSelections, nextSelections] =
      await Promise.all([
        currentCal ? this.repo.listHolidaysByCalendar(currentCal.id) : [],
        nextCal ? this.repo.listHolidaysByCalendar(nextCal.id) : [],
        this.repo.listUserSelectedHolidayIds(userId, currentYear),
        this.repo.listUserSelectedHolidayIds(userId, currentYear + 1),
      ])

    const selectedSet = new Set([...currentSelections, ...nextSelections])
    const allUpcoming = [...currentHolidays, ...nextHolidays]
      .filter(
        (h) => h.date >= fromDate && (!h.isOptional || selectedSet.has(h.id))
      )
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, limit)

    return allUpcoming.map((h) => ({
      ...this.enrichHoliday(h, policy, selectedSet),
      daysUntil: Math.max(0, diffInDays(fromDate, h.date)),
    }))
  }

  async getRestrictedHolidayPool(
    userId: string,
    year = parseIsoDate(localToday()).getUTCFullYear()
  ): Promise<RestrictedHolidayPoolResponse> {
    const [policy, calendar, selectedList] = await Promise.all([
      this.repo.getDefaultWorkCalendarPolicy(),
      this.repo.findDefaultCalendarByYear(year),
      this.repo.listUserSelectedHolidayIds(userId, year),
    ])

    const quota =
      calendar?.restrictedHolidayQuota ?? policy.restrictedHolidayQuota
    const selectedSet = new Set(selectedList)
    const optionalHolidays = calendar
      ? await this.repo.listHolidaysByCalendar(calendar.id, {
          optionalOnly: true,
        })
      : []

    return {
      year,
      quota,
      usedCount: selectedList.length,
      remainingCount: Math.max(0, quota - selectedList.length),
      holidays: optionalHolidays.map((h) =>
        this.enrichHoliday(h, policy, selectedSet)
      ),
    }
  }

  async selectRestrictedHoliday(
    userId: string,
    holidayId: string
  ): Promise<RestrictedHolidaySelectionResponse> {
    const [target, policy] = await Promise.all([
      this.requireHoliday(holidayId),
      this.repo.getDefaultWorkCalendarPolicy(),
    ])
    if (!target.isOptional) {
      throw new ValidationError(
        "HOLIDAY_NOT_OPTIONAL",
        "Only optional / restricted holidays can be selected by employees",
        { holidayId }
      )
    }

    this.assertDateNotLocked(target.date, policy)

    const { year, quota } = await this.resolveYearAndQuota(target, policy)
    const { usedCount } = await this.repo.selectRestrictedHolidayAtomic({
      userId,
      holidayId,
      year,
      quota,
    })

    return {
      success: true,
      holidayId,
      year,
      usedCount,
      quota,
    }
  }

  async deselectRestrictedHoliday(
    userId: string,
    holidayId: string
  ): Promise<RestrictedHolidaySelectionResponse> {
    const [target, policy] = await Promise.all([
      this.requireHoliday(holidayId),
      this.repo.getDefaultWorkCalendarPolicy(),
    ])

    this.assertDateNotLocked(target.date, policy)

    const { year, quota } = await this.resolveYearAndQuota(target, policy)
    const { usedCount } = await this.repo.deselectRestrictedHoliday(
      userId,
      holidayId,
      year
    )

    return {
      success: true,
      holidayId,
      year,
      usedCount,
      quota,
    }
  }

  /**
   * Resolves whether an employee has an active Holiday on `date`.
   * Checks mandatory holidays, opted-in restricted holidays, and weekend substitution when enabled.
   */
  async findActiveHolidayForUserDate(
    userId: string,
    date: IsoDateString
  ): Promise<ResolvedHolidayForDay | null> {
    const year = parseIsoDate(date).getUTCFullYear()
    const [policy, calendar, selectedIds] = await Promise.all([
      this.repo.getDefaultWorkCalendarPolicy(),
      this.repo.findDefaultCalendarByYear(year),
      this.repo.listUserSelectedHolidayIds(userId, year),
    ])

    if (!calendar) {
      return null
    }

    const selectedSet = new Set(selectedIds)
    const direct = await this.repo.findHolidayByCalendarAndDate(
      calendar.id,
      date
    )

    if (direct && (!direct.isOptional || selectedSet.has(direct.id))) {
      return {
        holidayId: direct.id,
        name: direct.name,
        category: direct.category,
        reason: direct.reason,
        isOptional: direct.isOptional,
        isSubstituted: false,
        originalDate: direct.date,
      }
    }

    if (policy.allowWeekendSubstitution && !isWeeklyOffDate(date, policy)) {
      const holidays = await this.repo.listHolidaysByCalendar(calendar.id, {
        optionalOnly: false,
      })
      for (const h of holidays) {
        const subDate = findNextWorkingSubstituteDate(h.date, policy)
        if (subDate === date) {
          return {
            holidayId: h.id,
            name: `${h.name} (Observed)`,
            category: h.category,
            reason: h.reason,
            isOptional: false,
            isSubstituted: true,
            originalDate: h.date,
          }
        }
      }
    }

    return null
  }
}

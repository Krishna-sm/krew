import {
  HOLIDAY_DURATION_FULL_DAY,
  type CreateHolidayCalendarOutput,
  type CreateHolidayOutput,
  type HolidayCategory,
  type ListHolidayCalendarsQuery,
  type ListHolidaysQuery,
  type UpdateHolidayOutput,
  type UpdateWorkCalendarPolicyOutput,
} from "@krew/contracts-holiday"
import type { Database } from "@krew/db"
import {
  employeeHolidaySelection,
  holiday,
  holidayCalendar,
  user,
  workCalendarPolicy,
} from "@krew/db/schema"
import type {
  DayOfWeek,
  IsoDateString,
  WeekdayOccurrence,
} from "@krew/infra/date"
import { ConflictError, NotFoundError } from "@krew/infra/errors"
import { buildRowPatch } from "@krew/infra/validation"
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm"

import type {
  HolidayCalendarRecord,
  HolidayRecord,
  IHolidayRepository,
  WorkCalendarPolicyRecord,
} from "./holiday-repository"

function mapPolicyRow(
  row: typeof workCalendarPolicy.$inferSelect
): WorkCalendarPolicyRecord {
  return {
    id: row.id,
    name: row.name,
    weeklyOffDays: (row.weeklyOffDays ?? [0, 6]) as DayOfWeek[],
    alternateSaturdaysOff: (row.alternateSaturdaysOff ??
      []) as WeekdayOccurrence[],
    restrictedHolidayQuota: row.restrictedHolidayQuota,
    allowWeekendSubstitution: row.allowWeekendSubstitution,
    payrollLockedUntilDate: row.payrollLockedUntilDate
      ? (row.payrollLockedUntilDate as IsoDateString)
      : null,
    isDefault: row.isDefault,
  }
}

function mapHolidayRow(row: typeof holiday.$inferSelect): HolidayRecord {
  return {
    id: row.id,
    calendarId: row.calendarId,
    name: row.name,
    code: row.code,
    date: row.date as IsoDateString,
    category: row.category as HolidayCategory,
    reason: row.reason,
    duration: HOLIDAY_DURATION_FULL_DAY,
    isOptional: row.isOptional,
    notifyEmployees: row.notifyEmployees,
  }
}

export class DrizzleHolidayRepository implements IHolidayRepository {
  constructor(private readonly db: Database) {}

  async getDefaultWorkCalendarPolicy(): Promise<WorkCalendarPolicyRecord> {
    const [existing] = await this.db
      .select()
      .from(workCalendarPolicy)
      .where(eq(workCalendarPolicy.isDefault, true))
      .limit(1)

    if (existing) {
      return mapPolicyRow(existing)
    }

    const [created] = await this.db
      .insert(workCalendarPolicy)
      .values({
        name: "Default Work Calendar",
        weeklyOffDays: [0, 6],
        alternateSaturdaysOff: [],
        restrictedHolidayQuota: 2,
        allowWeekendSubstitution: false,
        isDefault: true,
      })
      .onConflictDoNothing()
      .returning()

    if (created) {
      return mapPolicyRow(created)
    }

    const [fallback] = await this.db
      .select()
      .from(workCalendarPolicy)
      .where(eq(workCalendarPolicy.isDefault, true))
      .limit(1)

    if (!fallback) {
      throw new NotFoundError(
        "WORK_CALENDAR_POLICY_NOT_FOUND",
        "Default work calendar policy not found"
      )
    }

    return mapPolicyRow(fallback)
  }

  async updateWorkCalendarPolicy(
    input: UpdateWorkCalendarPolicyOutput
  ): Promise<WorkCalendarPolicyRecord> {
    const existing = await this.getDefaultWorkCalendarPolicy()

    const patch = buildRowPatch(
      {
        name: existing.name,
        weeklyOffDays: existing.weeklyOffDays,
        alternateSaturdaysOff: existing.alternateSaturdaysOff,
        restrictedHolidayQuota: existing.restrictedHolidayQuota,
        allowWeekendSubstitution: existing.allowWeekendSubstitution,
        payrollLockedUntilDate: existing.payrollLockedUntilDate,
      },
      {
        name: input.name ?? existing.name,
        weeklyOffDays: input.weeklyOffDays,
        alternateSaturdaysOff: input.alternateSaturdaysOff,
        restrictedHolidayQuota: input.restrictedHolidayQuota,
        allowWeekendSubstitution: input.allowWeekendSubstitution,
        payrollLockedUntilDate: input.payrollLockedUntilDate,
      }
    )

    if (Object.keys(patch).length === 0) {
      return existing
    }

    const [updated] = await this.db
      .update(workCalendarPolicy)
      .set(patch)
      .where(eq(workCalendarPolicy.id, existing.id))
      .returning()

    return updated ? mapPolicyRow(updated) : existing
  }

  async listCalendars(
    query?: ListHolidayCalendarsQuery
  ): Promise<HolidayCalendarRecord[]> {
    const countsSq = this.db
      .select({
        calendarId: holiday.calendarId,
        holidayCount: sql<number>`count(*)::int`.as("holiday_count"),
      })
      .from(holiday)
      .groupBy(holiday.calendarId)
      .as("holiday_counts")

    const whereClause =
      query?.year !== undefined
        ? eq(holidayCalendar.year, query.year)
        : undefined

    const rows = await this.db
      .select({
        id: holidayCalendar.id,
        name: holidayCalendar.name,
        year: holidayCalendar.year,
        countryCode: holidayCalendar.countryCode,
        stateCode: holidayCalendar.stateCode,
        restrictedHolidayQuota: holidayCalendar.restrictedHolidayQuota,
        isDefault: holidayCalendar.isDefault,
        holidayCount: sql<number>`coalesce(${countsSq.holidayCount}, 0)::int`,
      })
      .from(holidayCalendar)
      .leftJoin(countsSq, eq(holidayCalendar.id, countsSq.calendarId))
      .where(whereClause)
      .orderBy(desc(holidayCalendar.year), desc(holidayCalendar.isDefault))

    return rows
  }

  async findCalendarById(id: string): Promise<HolidayCalendarRecord | null> {
    const [row] = await this.db
      .select()
      .from(holidayCalendar)
      .where(eq(holidayCalendar.id, id))
      .limit(1)

    if (!row) return null

    const [countRow] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(holiday)
      .where(eq(holiday.calendarId, id))

    return {
      id: row.id,
      name: row.name,
      year: row.year,
      countryCode: row.countryCode,
      stateCode: row.stateCode,
      restrictedHolidayQuota: row.restrictedHolidayQuota,
      isDefault: row.isDefault,
      holidayCount: countRow?.count ?? 0,
    }
  }

  async findDefaultCalendarByYear(
    year: number
  ): Promise<HolidayCalendarRecord | null> {
    const [row] = await this.db
      .select()
      .from(holidayCalendar)
      .where(eq(holidayCalendar.year, year))
      .orderBy(desc(holidayCalendar.isDefault), asc(holidayCalendar.createdAt))
      .limit(1)

    if (!row) return null

    const [countRow] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(holiday)
      .where(eq(holiday.calendarId, row.id))

    return {
      id: row.id,
      name: row.name,
      year: row.year,
      countryCode: row.countryCode,
      stateCode: row.stateCode,
      restrictedHolidayQuota: row.restrictedHolidayQuota,
      isDefault: row.isDefault,
      holidayCount: countRow?.count ?? 0,
    }
  }

  async createCalendar(
    input: CreateHolidayCalendarOutput
  ): Promise<HolidayCalendarRecord> {
    return this.db.transaction(async (tx) => {
      if (input.isDefault) {
        await tx
          .update(holidayCalendar)
          .set({ isDefault: false })
          .where(
            and(
              eq(holidayCalendar.year, input.year),
              eq(holidayCalendar.isDefault, true)
            )
          )
      }

      const [created] = await tx
        .insert(holidayCalendar)
        .values({
          name: input.name,
          year: input.year,
          countryCode: input.countryCode,
          stateCode: input.stateCode ?? null,
          restrictedHolidayQuota: input.restrictedHolidayQuota,
          isDefault: input.isDefault,
        })
        .returning()

      if (!created) {
        throw new ConflictError(
          "CALENDAR_CREATE_FAILED",
          "Could not create holiday calendar"
        )
      }

      return {
        id: created.id,
        name: created.name,
        year: created.year,
        countryCode: created.countryCode,
        stateCode: created.stateCode,
        restrictedHolidayQuota: created.restrictedHolidayQuota,
        isDefault: created.isDefault,
        holidayCount: 0,
      }
    })
  }

  async listHolidaysByCalendar(
    calendarId: string,
    query?: ListHolidaysQuery
  ): Promise<HolidayRecord[]> {
    const conditions = [eq(holiday.calendarId, calendarId)]
    if (query?.category) {
      conditions.push(eq(holiday.category, query.category))
    }
    if (query?.optionalOnly !== undefined) {
      conditions.push(eq(holiday.isOptional, query.optionalOnly))
    }
    const trimmedSearch = query?.search?.trim()
    if (trimmedSearch) {
      const pattern = `%${trimmedSearch}%`
      const searchCondition = or(
        ilike(holiday.name, pattern),
        ilike(holiday.code, pattern),
        ilike(holiday.category, pattern),
        ilike(holiday.reason, pattern)
      )
      if (searchCondition) {
        conditions.push(searchCondition)
      }
    }

    const rows = await this.db
      .select()
      .from(holiday)
      .where(and(...conditions))
      .orderBy(asc(holiday.date))

    return rows.map(mapHolidayRow)
  }

  async findHolidayById(id: string): Promise<HolidayRecord | null> {
    const [row] = await this.db
      .select()
      .from(holiday)
      .where(eq(holiday.id, id))
      .limit(1)

    return row ? mapHolidayRow(row) : null
  }

  async findHolidayByCalendarAndDate(
    calendarId: string,
    date: IsoDateString
  ): Promise<HolidayRecord | null> {
    const [row] = await this.db
      .select()
      .from(holiday)
      .where(and(eq(holiday.calendarId, calendarId), eq(holiday.date, date)))
      .limit(1)

    return row ? mapHolidayRow(row) : null
  }

  async createHoliday(
    input: CreateHolidayOutput & { code: string }
  ): Promise<HolidayRecord> {
    const [created] = await this.db
      .insert(holiday)
      .values({
        calendarId: input.calendarId,
        name: input.name,
        code: input.code,
        date: input.date,
        category: input.category,
        reason: input.reason,
        duration: HOLIDAY_DURATION_FULL_DAY,
        isOptional: input.isOptional,
        notifyEmployees: input.notifyEmployees,
      })
      .returning()

    if (!created) {
      throw new ConflictError(
        "HOLIDAY_CREATE_FAILED",
        "Failed to create holiday"
      )
    }

    return mapHolidayRow(created)
  }

  async updateHoliday(
    id: string,
    input: UpdateHolidayOutput
  ): Promise<HolidayRecord | null> {
    const [existing] = await this.db
      .select()
      .from(holiday)
      .where(eq(holiday.id, id))
      .limit(1)

    if (!existing) return null

    const patch = buildRowPatch(
      {
        name: existing.name,
        date: existing.date,
        category: existing.category,
        reason: existing.reason,
        isOptional: existing.isOptional,
        notifyEmployees: existing.notifyEmployees,
      },
      {
        name: input.name ?? existing.name,
        date: input.date ?? existing.date,
        category: input.category ?? existing.category,
        reason: input.reason ?? existing.reason,
        isOptional: input.isOptional ?? existing.isOptional,
        notifyEmployees: input.notifyEmployees ?? existing.notifyEmployees,
      }
    )

    if (Object.keys(patch).length === 0) {
      return mapHolidayRow(existing)
    }

    const [updated] = await this.db
      .update(holiday)
      .set(patch)
      .where(eq(holiday.id, id))
      .returning()

    return mapHolidayRow(updated ?? existing)
  }

  async deleteHoliday(id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(holiday)
      .where(eq(holiday.id, id))
      .returning({ id: holiday.id })

    return deleted.length > 0
  }

  async cloneHolidaysToCalendar(
    targetCalendarId: string,
    entries: Array<{
      name: string
      code: string
      date: IsoDateString
      category: HolidayCategory
      reason: string
      duration: "FULL_DAY"
      isOptional: boolean
      notifyEmployees: boolean
    }>
  ): Promise<{ createdCount: number; skippedCount: number }> {
    if (entries.length === 0) {
      return { createdCount: 0, skippedCount: 0 }
    }

    const inserted = await this.db
      .insert(holiday)
      .values(
        entries.map((entry) => ({
          calendarId: targetCalendarId,
          ...entry,
        }))
      )
      .onConflictDoNothing({
        target: [holiday.calendarId, holiday.date],
      })
      .returning({ id: holiday.id })

    const createdCount = inserted.length
    const skippedCount = entries.length - createdCount
    return { createdCount, skippedCount }
  }

  async listUserSelectedHolidayIds(
    userId: string,
    year: number
  ): Promise<string[]> {
    const rows = await this.db
      .select({ holidayId: employeeHolidaySelection.holidayId })
      .from(employeeHolidaySelection)
      .where(
        and(
          eq(employeeHolidaySelection.userId, userId),
          eq(employeeHolidaySelection.year, year)
        )
      )

    return rows.map((r) => r.holidayId)
  }

  async selectRestrictedHolidayAtomic(params: {
    userId: string
    holidayId: string
    year: number
    quota: number
  }): Promise<{ usedCount: number }> {
    return this.db.transaction(async (tx) => {
      // Lock the user row to serialize concurrent RH selections across tabs (Breaker 7)
      const [lockedUser] = await tx
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, params.userId))
        .for("update")

      if (!lockedUser) {
        throw new NotFoundError(
          "EMPLOYEE_NOT_FOUND",
          `Employee "${params.userId}" was not found`,
          { userId: params.userId }
        )
      }

      const existingSelections = await tx
        .select({ holidayId: employeeHolidaySelection.holidayId })
        .from(employeeHolidaySelection)
        .where(
          and(
            eq(employeeHolidaySelection.userId, params.userId),
            eq(employeeHolidaySelection.year, params.year)
          )
        )

      if (existingSelections.some((s) => s.holidayId === params.holidayId)) {
        return { usedCount: existingSelections.length }
      }

      if (existingSelections.length >= params.quota) {
        throw new ConflictError(
          "RESTRICTED_HOLIDAY_QUOTA_EXCEEDED",
          `Restricted holiday quota of ${params.quota} for ${params.year} has been reached`,
          {
            year: params.year,
            quota: params.quota,
            usedCount: existingSelections.length,
          }
        )
      }

      await tx.insert(employeeHolidaySelection).values({
        userId: params.userId,
        holidayId: params.holidayId,
        year: params.year,
      })

      return { usedCount: existingSelections.length + 1 }
    })
  }

  async deselectRestrictedHoliday(
    userId: string,
    holidayId: string,
    year: number
  ): Promise<{ removed: boolean; usedCount: number }> {
    const deleted = await this.db
      .delete(employeeHolidaySelection)
      .where(
        and(
          eq(employeeHolidaySelection.userId, userId),
          eq(employeeHolidaySelection.holidayId, holidayId),
          eq(employeeHolidaySelection.year, year)
        )
      )
      .returning({ id: employeeHolidaySelection.id })

    const remaining = await this.listUserSelectedHolidayIds(userId, year)
    return { removed: deleted.length > 0, usedCount: remaining.length }
  }
}

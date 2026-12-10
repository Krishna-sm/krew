import type {
  CreateHolidayCalendarOutput,
  CreateHolidayOutput,
  HolidayCategory,
  ListHolidayCalendarsQuery,
  ListHolidaysQuery,
  UpdateHolidayOutput,
  UpdateWorkCalendarPolicyOutput,
} from "@krew/contracts-holiday"
import type {
  DayOfWeek,
  IsoDateString,
  WeekdayOccurrence,
} from "@krew/infra/date"
import { ConflictError, ValidationError } from "@krew/infra/errors"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type {
  HolidayCalendarRecord,
  HolidayRecord,
  IHolidayRepository,
  WorkCalendarPolicyRecord,
} from "../repositories/holiday-repository"
import { HolidayService, isWeeklyOffDate } from "./holiday-service"

class MockHolidayRepository implements IHolidayRepository {
  public policy: WorkCalendarPolicyRecord = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Default Work Calendar",
    weeklyOffDays: [0, 6] as DayOfWeek[],
    alternateSaturdaysOff: [] as WeekdayOccurrence[],
    restrictedHolidayQuota: 2,
    allowWeekendSubstitution: false,
    payrollLockedUntilDate: null,
    isDefault: true,
  }
  public calendars = new Map<string, HolidayCalendarRecord>()
  public holidays = new Map<string, HolidayRecord>()
  public selections = new Map<string, Set<string>>() // `${userId}:${year}` -> Set<holidayId>
  private seq = 1

  private nextId(prefix: string): string {
    const suffix = String(this.seq++).padStart(12, "0")
    return `00000000-0000-4000-${prefix}-${suffix}`
  }

  async getDefaultWorkCalendarPolicy(): Promise<WorkCalendarPolicyRecord> {
    return { ...this.policy }
  }

  async updateWorkCalendarPolicy(
    input: UpdateWorkCalendarPolicyOutput
  ): Promise<WorkCalendarPolicyRecord> {
    this.policy = {
      ...this.policy,
      name: input.name ?? this.policy.name,
      weeklyOffDays: input.weeklyOffDays,
      alternateSaturdaysOff: input.alternateSaturdaysOff,
      restrictedHolidayQuota: input.restrictedHolidayQuota,
      allowWeekendSubstitution: input.allowWeekendSubstitution,
      payrollLockedUntilDate: input.payrollLockedUntilDate,
    }
    return { ...this.policy }
  }

  async listCalendars(
    query?: ListHolidayCalendarsQuery
  ): Promise<HolidayCalendarRecord[]> {
    const list = [...this.calendars.values()].filter(
      (c) => query?.year === undefined || c.year === query.year
    )
    return list.map((c) => ({
      ...c,
      holidayCount: [...this.holidays.values()].filter(
        (h) => h.calendarId === c.id
      ).length,
    }))
  }

  async findCalendarById(id: string): Promise<HolidayCalendarRecord | null> {
    const cal = this.calendars.get(id)
    if (!cal) return null
    return {
      ...cal,
      holidayCount: [...this.holidays.values()].filter(
        (h) => h.calendarId === id
      ).length,
    }
  }

  async findDefaultCalendarByYear(
    year: number
  ): Promise<HolidayCalendarRecord | null> {
    const matches = [...this.calendars.values()].filter((c) => c.year === year)
    const found = matches.find((c) => c.isDefault) ?? matches[0]
    return found ? this.findCalendarById(found.id) : null
  }

  async createCalendar(
    input: CreateHolidayCalendarOutput
  ): Promise<HolidayCalendarRecord> {
    if (input.isDefault) {
      for (const cal of this.calendars.values()) {
        if (cal.year === input.year) cal.isDefault = false
      }
    }
    const created: HolidayCalendarRecord = {
      id: this.nextId("8001"),
      name: input.name,
      year: input.year,
      countryCode: input.countryCode,
      stateCode: input.stateCode ?? null,
      restrictedHolidayQuota: input.restrictedHolidayQuota,
      isDefault: input.isDefault,
      holidayCount: 0,
    }
    this.calendars.set(created.id, created)
    return created
  }

  async listHolidaysByCalendar(
    calendarId: string,
    query?: ListHolidaysQuery
  ): Promise<HolidayRecord[]> {
    const searchTerm = query?.search?.trim().toLowerCase()
    return [...this.holidays.values()]
      .filter((h) => {
        if (h.calendarId !== calendarId) return false
        if (query?.category && h.category !== query.category) return false
        if (
          query?.optionalOnly !== undefined &&
          h.isOptional !== query.optionalOnly
        ) {
          return false
        }
        if (searchTerm) {
          const haystack = [h.name, h.code, h.category, h.reason]
            .join(" ")
            .toLowerCase()
          if (!haystack.includes(searchTerm)) {
            return false
          }
        }
        return true
      })
      .sort((a, b) => a.date.localeCompare(b.date))
  }

  async findHolidayById(id: string): Promise<HolidayRecord | null> {
    return this.holidays.get(id) ?? null
  }

  async findHolidayByCalendarAndDate(
    calendarId: string,
    date: IsoDateString
  ): Promise<HolidayRecord | null> {
    return (
      [...this.holidays.values()].find(
        (h) => h.calendarId === calendarId && h.date === date
      ) ?? null
    )
  }

  async createHoliday(
    input: CreateHolidayOutput & { code: string }
  ): Promise<HolidayRecord> {
    const created: HolidayRecord = {
      id: this.nextId("8002"),
      calendarId: input.calendarId,
      name: input.name,
      code: input.code,
      date: input.date,
      category: input.category,
      reason: input.reason,
      duration: "FULL_DAY",
      isOptional: input.isOptional,
      notifyEmployees: input.notifyEmployees,
    }
    this.holidays.set(created.id, created)
    return created
  }

  async updateHoliday(
    id: string,
    input: UpdateHolidayOutput
  ): Promise<HolidayRecord | null> {
    const existing = this.holidays.get(id)
    if (!existing) return null
    const updated: HolidayRecord = {
      ...existing,
      ...input,
    }
    this.holidays.set(id, updated)
    return updated
  }

  async deleteHoliday(id: string): Promise<boolean> {
    return this.holidays.delete(id)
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
    let createdCount = 0
    for (const entry of entries) {
      const exists = await this.findHolidayByCalendarAndDate(
        targetCalendarId,
        entry.date
      )
      if (!exists) {
        await this.createHoliday({
          calendarId: targetCalendarId,
          ...entry,
        })
        createdCount += 1
      }
    }
    return {
      createdCount,
      skippedCount: entries.length - createdCount,
    }
  }

  async listUserSelectedHolidayIds(
    userId: string,
    year: number
  ): Promise<string[]> {
    return [...(this.selections.get(`${userId}:${year}`) ?? [])]
  }

  async selectRestrictedHolidayAtomic(params: {
    userId: string
    holidayId: string
    year: number
    quota: number
  }): Promise<{ usedCount: number }> {
    const key = `${params.userId}:${params.year}`
    const set = this.selections.get(key) ?? new Set<string>()
    if (set.has(params.holidayId)) {
      return { usedCount: set.size }
    }
    if (set.size >= params.quota) {
      throw new ConflictError(
        "RESTRICTED_HOLIDAY_QUOTA_EXCEEDED",
        "Quota reached"
      )
    }
    set.add(params.holidayId)
    this.selections.set(key, set)
    return { usedCount: set.size }
  }

  async deselectRestrictedHoliday(
    userId: string,
    holidayId: string,
    year: number
  ): Promise<{ removed: boolean; usedCount: number }> {
    const key = `${userId}:${year}`
    const set = this.selections.get(key) ?? new Set<string>()
    const removed = set.delete(holidayId)
    return { removed, usedCount: set.size }
  }
}

describe("HolidayService & System Breakers", () => {
  let repo: MockHolidayRepository
  let service: HolidayService
  const userId = "00000000-0000-4000-8000-000000000010"
  let cal2026Id: string

  beforeEach(async () => {
    repo = new MockHolidayRepository()
    service = new HolidayService(repo)
    const cal = await service.createCalendar({
      name: "India National 2026",
      year: 2026,
      countryCode: "IND",
      restrictedHolidayQuota: 2,
      isDefault: true,
    })
    cal2026Id = cal.id
  })

  it("Breaker 1: blocks creating, updating, or deleting holidays on or before payrollLockedUntilDate", async () => {
    await service.updateWorkCalendarPolicy({
      weeklyOffDays: [0, 6],
      alternateSaturdaysOff: [],
      restrictedHolidayQuota: 2,
      allowWeekendSubstitution: false,
      payrollLockedUntilDate: "2026-10-31" as IsoDateString,
    })

    await expect(
      service.createHoliday({
        calendarId: cal2026Id,
        name: "Gandhi Jayanti",
        date: "2026-10-02" as IsoDateString,
        category: "National Statutory",
        reason: "Birth anniversary of Mahatma Gandhi",
        duration: "FULL_DAY",
        isOptional: false,
        notifyEmployees: true,
      })
    ).rejects.toThrowError(ConflictError)

    const diwali = await service.createHoliday({
      calendarId: cal2026Id,
      name: "Diwali",
      date: "2026-11-08" as IsoDateString,
      category: "Festival",
      reason: "Festival of lights",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })

    await expect(
      service.updateHoliday(diwali.id, {
        date: "2026-10-30" as IsoDateString,
      })
    ).rejects.toThrowError(ConflictError)

    await service.updateWorkCalendarPolicy({
      weeklyOffDays: [0, 6],
      alternateSaturdaysOff: [],
      restrictedHolidayQuota: 2,
      allowWeekendSubstitution: false,
      payrollLockedUntilDate: "2026-11-30" as IsoDateString,
    })

    await expect(service.deleteHoliday(diwali.id)).rejects.toThrowError(
      ConflictError
    )
  })

  it("Breaker 4: handles 5th Saturday occurrence strictly via ceil(day/7)", () => {
    const policy = {
      weeklyOffDays: [0] as DayOfWeek[],
      alternateSaturdaysOff: [2, 4] as WeekdayOccurrence[],
    }
    // October 2026 Saturdays: Oct 3 (1st), Oct 10 (2nd), Oct 17 (3rd), Oct 24 (4th), Oct 31 (5th)
    expect(isWeeklyOffDate("2026-10-03" as IsoDateString, policy)).toBe(false)
    expect(isWeeklyOffDate("2026-10-10" as IsoDateString, policy)).toBe(true)
    expect(isWeeklyOffDate("2026-10-17" as IsoDateString, policy)).toBe(false)
    expect(isWeeklyOffDate("2026-10-24" as IsoDateString, policy)).toBe(true)
    expect(isWeeklyOffDate("2026-10-31" as IsoDateString, policy)).toBe(false)
  })

  it("supports weekend clash detection and optional weekend substitution", async () => {
    // 2026-11-08 is a Sunday
    const diwali = await service.createHoliday({
      calendarId: cal2026Id,
      name: "Diwali",
      date: "2026-11-08" as IsoDateString,
      category: "Festival",
      reason: "Festival of lights",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })
    expect(diwali.isWeekendClash).toBe(true)
    expect(diwali.isSubstituted).toBe(false)

    await service.updateWorkCalendarPolicy({
      weeklyOffDays: [0, 6],
      alternateSaturdaysOff: [],
      restrictedHolidayQuota: 2,
      allowWeekendSubstitution: true,
      payrollLockedUntilDate: null,
    })

    // Monday Nov 9 should resolve as observed holiday
    const observed = await service.findActiveHolidayForUserDate(
      userId,
      "2026-11-09" as IsoDateString
    )
    expect(observed).not.toBeNull()
    expect(observed?.isSubstituted).toBe(true)
    expect(observed?.name).toBe("Diwali (Observed)")
  })

  it("Breaker 7: enforces restricted holiday quota and rejects mandatory holiday selection", async () => {
    const mandatory = await service.createHoliday({
      calendarId: cal2026Id,
      name: "Republic Day",
      date: "2026-01-26" as IsoDateString,
      category: "National Statutory",
      reason: "Constitution Day",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })
    const rh1 = await service.createHoliday({
      calendarId: cal2026Id,
      name: "Pongal",
      date: "2026-01-14" as IsoDateString,
      category: "Optional Floating",
      reason: "Harvest festival",
      duration: "FULL_DAY",
      isOptional: true,
      notifyEmployees: true,
    })
    const rh2 = await service.createHoliday({
      calendarId: cal2026Id,
      name: "Good Friday",
      date: "2026-04-03" as IsoDateString,
      category: "Optional Floating",
      reason: "Good Friday observance",
      duration: "FULL_DAY",
      isOptional: true,
      notifyEmployees: true,
    })
    const rh3 = await service.createHoliday({
      calendarId: cal2026Id,
      name: "Onam",
      date: "2026-08-26" as IsoDateString,
      category: "Optional Floating",
      reason: "Harvest festival of Kerala",
      duration: "FULL_DAY",
      isOptional: true,
      notifyEmployees: true,
    })

    await expect(
      service.selectRestrictedHoliday(userId, mandatory.id)
    ).rejects.toThrowError(ValidationError)

    // Non-selected RH is NOT active for employee
    expect(
      await service.findActiveHolidayForUserDate(
        userId,
        "2026-01-14" as IsoDateString
      )
    ).toBeNull()

    await service.selectRestrictedHoliday(userId, rh1.id)
    await service.selectRestrictedHoliday(userId, rh2.id)

    // Selected RH IS active for employee
    expect(
      (
        await service.findActiveHolidayForUserDate(
          userId,
          "2026-01-14" as IsoDateString
        )
      )?.name
    ).toBe("Pongal")

    // 3rd selection exceeds quota of 2
    await expect(
      service.selectRestrictedHoliday(userId, rh3.id)
    ).rejects.toThrowError(ConflictError)

    const pool = await service.getRestrictedHolidayPool(userId, 2026)
    expect(pool.usedCount).toBe(2)
    expect(pool.remainingCount).toBe(0)
  })

  it("Breaker 8: idempotently clones holidays across years and clamps Feb 29 on non-leap years", async () => {
    const leapCal = await service.createCalendar({
      name: "India 2024",
      year: 2024,
      countryCode: "IND",
      restrictedHolidayQuota: 2,
      isDefault: true,
    })
    await service.createHoliday({
      calendarId: leapCal.id,
      name: "Leap Day Special",
      date: "2024-02-29" as IsoDateString,
      category: "Company Special",
      reason: "Quadrennial company day",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })

    const firstClone = await service.cloneHolidaysFromYear(cal2026Id, 2024)
    expect(firstClone.createdCount).toBe(1)
    expect(firstClone.skippedCount).toBe(0)

    const clonedList = await service.listHolidaysByCalendar(cal2026Id, userId)
    expect(clonedList[0]?.date).toBe("2026-02-28")

    // Second clone is idempotent
    const secondClone = await service.cloneHolidaysFromYear(cal2026Id, 2024)
    expect(secondClone.createdCount).toBe(0)
    expect(secondClone.skippedCount).toBe(1)
  })

  it("Breaker 5: invokes onHolidayDeclared hook only for mandatory holidays", async () => {
    const onHolidayDeclared = vi.fn(async () => {})
    const hookedService = new HolidayService(repo, { onHolidayDeclared })

    await hookedService.createHoliday({
      calendarId: cal2026Id,
      name: "Optional Day",
      date: "2026-05-01" as IsoDateString,
      category: "Optional Floating",
      reason: "Optional observance",
      duration: "FULL_DAY",
      isOptional: true,
      notifyEmployees: true,
    })
    expect(onHolidayDeclared).not.toHaveBeenCalled()

    await hookedService.createHoliday({
      calendarId: cal2026Id,
      name: "Founder Day",
      date: "2026-06-15" as IsoDateString,
      category: "Company Special",
      reason: "Company foundation anniversary",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })
    expect(onHolidayDeclared).toHaveBeenCalledTimes(1)
  })

  it("returns upcoming holidays across year boundary", async () => {
    const cal2027 = await service.createCalendar({
      name: "India 2027",
      year: 2027,
      countryCode: "IND",
      restrictedHolidayQuota: 2,
      isDefault: true,
    })
    await service.createHoliday({
      calendarId: cal2027.id,
      name: "New Year 2027",
      date: "2027-01-01" as IsoDateString,
      category: "Company Special",
      reason: "New Year holiday",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })

    const upcoming = await service.getUpcomingHolidays(
      userId,
      5,
      "2026-12-28" as IsoDateString
    )
    expect(upcoming).toHaveLength(1)
    expect(upcoming[0]?.name).toBe("New Year 2027")
    expect(upcoming[0]?.daysUntil).toBe(4)
  })

  it("filters holidays by server-side search query across name, category, and reason", async () => {
    await service.createHoliday({
      calendarId: cal2026Id,
      name: "Diwali",
      date: "2026-11-08" as IsoDateString,
      category: "Festival",
      reason: "Festival of lights",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })
    await service.createHoliday({
      calendarId: cal2026Id,
      name: "Republic Day",
      date: "2026-01-26" as IsoDateString,
      category: "National Statutory",
      reason: "Constitution Day celebration",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
    })

    const byName = await service.listHolidaysByCalendar(cal2026Id, userId, {
      search: "diw",
    })
    expect(byName.map((h) => h.name)).toEqual(["Diwali"])

    const byReason = await service.listHolidaysByCalendar(cal2026Id, userId, {
      search: "constitution",
    })
    expect(byReason.map((h) => h.name)).toEqual(["Republic Day"])
  })
})

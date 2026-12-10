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

export interface WorkCalendarPolicyRecord {
  id: string
  name: string
  weeklyOffDays: DayOfWeek[]
  alternateSaturdaysOff: WeekdayOccurrence[]
  restrictedHolidayQuota: number
  allowWeekendSubstitution: boolean
  payrollLockedUntilDate: IsoDateString | null
  isDefault: boolean
}

export interface HolidayCalendarRecord {
  id: string
  name: string
  year: number
  countryCode: string
  stateCode: string | null
  restrictedHolidayQuota: number
  isDefault: boolean
  holidayCount: number
}

export interface HolidayRecord {
  id: string
  calendarId: string
  name: string
  code: string
  date: IsoDateString
  category: HolidayCategory
  reason: string
  duration: "FULL_DAY"
  isOptional: boolean
  notifyEmployees: boolean
}

export interface ActiveHolidayMatch {
  holiday: HolidayRecord
  isSubstituted: boolean
  originalDate: IsoDateString
}

export interface IHolidayRepository {
  getDefaultWorkCalendarPolicy(): Promise<WorkCalendarPolicyRecord>
  updateWorkCalendarPolicy(
    input: UpdateWorkCalendarPolicyOutput
  ): Promise<WorkCalendarPolicyRecord>

  listCalendars(
    query?: ListHolidayCalendarsQuery
  ): Promise<HolidayCalendarRecord[]>
  findCalendarById(id: string): Promise<HolidayCalendarRecord | null>
  findDefaultCalendarByYear(year: number): Promise<HolidayCalendarRecord | null>
  createCalendar(
    input: CreateHolidayCalendarOutput
  ): Promise<HolidayCalendarRecord>

  listHolidaysByCalendar(
    calendarId: string,
    query?: ListHolidaysQuery
  ): Promise<HolidayRecord[]>
  findHolidayById(id: string): Promise<HolidayRecord | null>
  findHolidayByCalendarAndDate(
    calendarId: string,
    date: IsoDateString
  ): Promise<HolidayRecord | null>
  createHoliday(
    input: CreateHolidayOutput & { code: string }
  ): Promise<HolidayRecord>
  updateHoliday(
    id: string,
    input: UpdateHolidayOutput
  ): Promise<HolidayRecord | null>
  deleteHoliday(id: string): Promise<boolean>

  cloneHolidaysToCalendar(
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
  ): Promise<{ createdCount: number; skippedCount: number }>

  listUserSelectedHolidayIds(userId: string, year: number): Promise<string[]>
  selectRestrictedHolidayAtomic(params: {
    userId: string
    holidayId: string
    year: number
    quota: number
  }): Promise<{ usedCount: number }>
  deselectRestrictedHoliday(
    userId: string,
    holidayId: string,
    year: number
  ): Promise<{ removed: boolean; usedCount: number }>
}

import type {
  BulkScheduleUpdateInput,
  DayOverrideInput,
  WeeklyScheduleDayInput,
} from "@krew/contracts-shift"

export interface EmployeeWeeklyScheduleRecord {
  id: string
  userId: string
  dayOfWeek: number
  isWorkingDay: boolean
  workMode: string
  startTime: string | null
  endTime: string | null
  graceMinutes: number
  alternateSaturdaysOff: number[] | null
}

export interface EmployeeDayOverrideRecord {
  id: string
  userId: string
  date: string
  isOff: boolean
  overrideWorkMode: string | null
  overrideStartTime: string | null
  overrideEndTime: string | null
  reason: string
  changedByUserId: string | null
  createdAt: Date
}

export interface IShiftRepository {
  findWeeklyScheduleByUserId(
    userId: string
  ): Promise<EmployeeWeeklyScheduleRecord[]>

  upsertWeeklySchedule(
    userId: string,
    days: WeeklyScheduleDayInput[]
  ): Promise<EmployeeWeeklyScheduleRecord[]>

  findDayOverride(
    userId: string,
    date: string
  ): Promise<EmployeeDayOverrideRecord | null>

  findDayOverridesByMonth(
    userId: string,
    year: number,
    month: number
  ): Promise<EmployeeDayOverrideRecord[]>

  upsertDayOverride(
    userId: string,
    actorUserId: string,
    input: DayOverrideInput
  ): Promise<EmployeeDayOverrideRecord>

  deleteDayOverride(userId: string, date: string): Promise<boolean>

  bulkUpdateSchedules(
    input: BulkScheduleUpdateInput
  ): Promise<{ updatedCount: number }>

  userExists(userId: string): Promise<boolean>
}

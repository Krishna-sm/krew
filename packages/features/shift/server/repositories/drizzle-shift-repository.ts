import type {
  BulkScheduleUpdateInput,
  DayOverrideInput,
  WeeklyScheduleDayInput,
} from "@krew/contracts-shift"
import type { Database } from "@krew/db"
import {
  employeeDayOverride,
  employeeWeeklySchedule,
  user,
} from "@krew/db/schema"
import { and, asc, eq, gte, isNull, lte } from "drizzle-orm"

import type {
  EmployeeDayOverrideRecord,
  EmployeeWeeklyScheduleRecord,
  IShiftRepository,
} from "./shift-repository"

export class DrizzleShiftRepository implements IShiftRepository {
  constructor(private readonly db: Database) {}

  async userExists(userId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: user.id })
      .from(user)
      .where(and(eq(user.id, userId), isNull(user.archivedAt)))
      .limit(1)
    return Boolean(row)
  }

  async findWeeklyScheduleByUserId(
    userId: string
  ): Promise<EmployeeWeeklyScheduleRecord[]> {
    return this.db
      .select({
        id: employeeWeeklySchedule.id,
        userId: employeeWeeklySchedule.userId,
        dayOfWeek: employeeWeeklySchedule.dayOfWeek,
        isWorkingDay: employeeWeeklySchedule.isWorkingDay,
        workMode: employeeWeeklySchedule.workMode,
        startTime: employeeWeeklySchedule.startTime,
        endTime: employeeWeeklySchedule.endTime,
        graceMinutes: employeeWeeklySchedule.graceMinutes,
        alternateSaturdaysOff: employeeWeeklySchedule.alternateSaturdaysOff,
      })
      .from(employeeWeeklySchedule)
      .where(eq(employeeWeeklySchedule.userId, userId))
      .orderBy(asc(employeeWeeklySchedule.dayOfWeek))
  }

  async upsertWeeklySchedule(
    userId: string,
    days: WeeklyScheduleDayInput[]
  ): Promise<EmployeeWeeklyScheduleRecord[]> {
    return this.db.transaction(async (tx) => {
      for (const day of days) {
        await tx
          .insert(employeeWeeklySchedule)
          .values({
            userId,
            dayOfWeek: day.dayOfWeek,
            isWorkingDay: day.isWorkingDay,
            workMode: day.workMode,
            startTime: day.startTime ?? null,
            endTime: day.endTime ?? null,
            graceMinutes: day.graceMinutes,
            alternateSaturdaysOff: day.alternateSaturdaysOff,
          })
          .onConflictDoUpdate({
            target: [
              employeeWeeklySchedule.userId,
              employeeWeeklySchedule.dayOfWeek,
            ],
            set: {
              isWorkingDay: day.isWorkingDay,
              workMode: day.workMode,
              startTime: day.startTime ?? null,
              endTime: day.endTime ?? null,
              graceMinutes: day.graceMinutes,
              alternateSaturdaysOff: day.alternateSaturdaysOff,
            },
          })
      }

      return tx
        .select({
          id: employeeWeeklySchedule.id,
          userId: employeeWeeklySchedule.userId,
          dayOfWeek: employeeWeeklySchedule.dayOfWeek,
          isWorkingDay: employeeWeeklySchedule.isWorkingDay,
          workMode: employeeWeeklySchedule.workMode,
          startTime: employeeWeeklySchedule.startTime,
          endTime: employeeWeeklySchedule.endTime,
          graceMinutes: employeeWeeklySchedule.graceMinutes,
          alternateSaturdaysOff: employeeWeeklySchedule.alternateSaturdaysOff,
        })
        .from(employeeWeeklySchedule)
        .where(eq(employeeWeeklySchedule.userId, userId))
        .orderBy(asc(employeeWeeklySchedule.dayOfWeek))
    })
  }

  async findDayOverride(
    userId: string,
    date: string
  ): Promise<EmployeeDayOverrideRecord | null> {
    const [row] = await this.db
      .select({
        id: employeeDayOverride.id,
        userId: employeeDayOverride.userId,
        date: employeeDayOverride.date,
        isOff: employeeDayOverride.isOff,
        overrideWorkMode: employeeDayOverride.overrideWorkMode,
        overrideStartTime: employeeDayOverride.overrideStartTime,
        overrideEndTime: employeeDayOverride.overrideEndTime,
        reason: employeeDayOverride.reason,
        changedByUserId: employeeDayOverride.changedByUserId,
        createdAt: employeeDayOverride.createdAt,
      })
      .from(employeeDayOverride)
      .where(
        and(
          eq(employeeDayOverride.userId, userId),
          eq(employeeDayOverride.date, date)
        )
      )
      .limit(1)

    return row ?? null
  }

  async findDayOverridesByMonth(
    userId: string,
    year: number,
    month: number
  ): Promise<EmployeeDayOverrideRecord[]> {
    const padMonth = String(month).padStart(2, "0")
    const lastDayOfMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
    const startDate = `${year}-${padMonth}-01`
    const endDate = `${year}-${padMonth}-${String(lastDayOfMonth).padStart(2, "0")}`

    return this.db
      .select({
        id: employeeDayOverride.id,
        userId: employeeDayOverride.userId,
        date: employeeDayOverride.date,
        isOff: employeeDayOverride.isOff,
        overrideWorkMode: employeeDayOverride.overrideWorkMode,
        overrideStartTime: employeeDayOverride.overrideStartTime,
        overrideEndTime: employeeDayOverride.overrideEndTime,
        reason: employeeDayOverride.reason,
        changedByUserId: employeeDayOverride.changedByUserId,
        createdAt: employeeDayOverride.createdAt,
      })
      .from(employeeDayOverride)
      .where(
        and(
          eq(employeeDayOverride.userId, userId),
          gte(employeeDayOverride.date, startDate),
          lte(employeeDayOverride.date, endDate)
        )
      )
      .orderBy(asc(employeeDayOverride.date))
  }

  async upsertDayOverride(
    userId: string,
    actorUserId: string,
    input: DayOverrideInput
  ): Promise<EmployeeDayOverrideRecord> {
    const [row] = await this.db
      .insert(employeeDayOverride)
      .values({
        userId,
        date: input.date,
        isOff: input.isOff,
        overrideWorkMode: input.overrideWorkMode ?? null,
        overrideStartTime: input.overrideStartTime ?? null,
        overrideEndTime: input.overrideEndTime ?? null,
        reason: input.reason,
        changedByUserId: actorUserId,
      })
      .onConflictDoUpdate({
        target: [employeeDayOverride.userId, employeeDayOverride.date],
        set: {
          isOff: input.isOff,
          overrideWorkMode: input.overrideWorkMode ?? null,
          overrideStartTime: input.overrideStartTime ?? null,
          overrideEndTime: input.overrideEndTime ?? null,
          reason: input.reason,
          changedByUserId: actorUserId,
        },
      })
      .returning({
        id: employeeDayOverride.id,
        userId: employeeDayOverride.userId,
        date: employeeDayOverride.date,
        isOff: employeeDayOverride.isOff,
        overrideWorkMode: employeeDayOverride.overrideWorkMode,
        overrideStartTime: employeeDayOverride.overrideStartTime,
        overrideEndTime: employeeDayOverride.overrideEndTime,
        reason: employeeDayOverride.reason,
        changedByUserId: employeeDayOverride.changedByUserId,
        createdAt: employeeDayOverride.createdAt,
      })

    return row!
  }

  async deleteDayOverride(userId: string, date: string): Promise<boolean> {
    const rows = await this.db
      .delete(employeeDayOverride)
      .where(
        and(
          eq(employeeDayOverride.userId, userId),
          eq(employeeDayOverride.date, date)
        )
      )
      .returning({ id: employeeDayOverride.id })

    return rows.length > 0
  }

  async bulkUpdateSchedules(
    input: BulkScheduleUpdateInput
  ): Promise<{ updatedCount: number }> {
    return this.db.transaction(async (tx) => {
      let count = 0
      for (const userId of input.userIds) {
        if (input.days) {
          for (const day of input.days) {
            await tx
              .insert(employeeWeeklySchedule)
              .values({
                userId,
                dayOfWeek: day.dayOfWeek,
                isWorkingDay: day.isWorkingDay,
                workMode: day.workMode,
                startTime: day.startTime ?? null,
                endTime: day.endTime ?? null,
                graceMinutes: day.graceMinutes,
                alternateSaturdaysOff: day.alternateSaturdaysOff,
              })
              .onConflictDoUpdate({
                target: [
                  employeeWeeklySchedule.userId,
                  employeeWeeklySchedule.dayOfWeek,
                ],
                set: {
                  isWorkingDay: day.isWorkingDay,
                  workMode: day.workMode,
                  startTime: day.startTime ?? null,
                  endTime: day.endTime ?? null,
                  graceMinutes: day.graceMinutes,
                  alternateSaturdaysOff: day.alternateSaturdaysOff,
                },
              })
          }
        } else if (input.timing) {
          // Update timings for working days
          await tx
            .update(employeeWeeklySchedule)
            .set({
              startTime: input.timing.startTime,
              endTime: input.timing.endTime,
              ...(input.timing.graceMinutes !== undefined
                ? { graceMinutes: input.timing.graceMinutes }
                : {}),
            })
            .where(
              and(
                eq(employeeWeeklySchedule.userId, userId),
                eq(employeeWeeklySchedule.isWorkingDay, true)
              )
            )
        } else if (input.workModeUpdate) {
          await tx
            .update(employeeWeeklySchedule)
            .set({
              workMode: input.workModeUpdate.workMode,
            })
            .where(
              and(
                eq(employeeWeeklySchedule.userId, userId),
                eq(
                  employeeWeeklySchedule.dayOfWeek,
                  input.workModeUpdate.dayOfWeek
                )
              )
            )
        }
        count++
      }
      return { updatedCount: count }
    })
  }
}

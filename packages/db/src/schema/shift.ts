import {
  type AnyPgColumn,
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  time,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { user } from "./user"

export const WORK_MODES = {
  inOffice: "IN_OFFICE",
  remoteWfh: "REMOTE_WFH",
} as const

export type WorkMode = (typeof WORK_MODES)[keyof typeof WORK_MODES]

export const employeeWeeklySchedule = pgTable(
  "employee_weekly_schedule",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, {
        onDelete: "cascade",
      }),
    dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    isWorkingDay: boolean("is_working_day").notNull().default(true),
    workMode: varchar("work_mode", { length: 20 })
      .notNull()
      .default(WORK_MODES.inOffice),
    startTime: time("start_time"),
    endTime: time("end_time"),
    graceMinutes: integer("grace_minutes").notNull().default(15),
    alternateSaturdaysOff: jsonb("alternate_saturdays_off")
      .$type<number[]>()
      .default([]),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("employee_weekly_schedule_user_day_idx").on(
      table.userId,
      table.dayOfWeek
    ),
  ]
)

export const employeeDayOverride = pgTable(
  "employee_day_override",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, {
        onDelete: "cascade",
      }),
    date: date("date").notNull(),
    isOff: boolean("is_off").notNull().default(false),
    overrideWorkMode: varchar("override_work_mode", { length: 20 }),
    overrideStartTime: time("override_start_time"),
    overrideEndTime: time("override_end_time"),
    reason: text("reason").notNull(),
    changedByUserId: uuid("changed_by_user_id").references(
      (): AnyPgColumn => user.id,
      {
        onDelete: "set null",
      }
    ),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("employee_day_override_user_date_idx").on(
      table.userId,
      table.date
    ),
  ]
)

export const shiftTemplate = pgTable("shift_template", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 100 }).notNull(),
  code: varchar({ length: 20 }).notNull().unique(),
  description: text(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  graceMinutes: integer("grace_minutes").notNull().default(15),
  weeklyOffDays: jsonb("weekly_off_days")
    .$type<number[]>()
    .notNull()
    .default([0, 6]),
  alternateSaturdays: jsonb("alternate_saturdays")
    .$type<number[]>()
    .default([]),
  isDefault: boolean("is_default").notNull().default(false),
  ...commonColumns(),
})

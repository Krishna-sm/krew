import { sql } from "drizzle-orm"
import {
  type AnyPgColumn,
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { user } from "./user"

export const HOLIDAY_DURATION_DEFAULT = "FULL_DAY" as const

/**
 * Organization-level Work Calendar Policy.
 * Defines the central recurring weekly-off pattern (5-day, 6-day, alternate Saturdays, custom),
 * restricted holiday annual quota, weekend substitution behavior, and closed payroll lock date.
 */
export const workCalendarPolicy = pgTable(
  "work_calendar_policy",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull().default("Default Work Calendar"),
    weeklyOffDays: jsonb("weekly_off_days")
      .$type<number[]>()
      .notNull()
      .default([0, 6]),
    alternateSaturdaysOff: jsonb("alternate_saturdays_off")
      .$type<number[]>()
      .notNull()
      .default([]),
    restrictedHolidayQuota: integer("restricted_holiday_quota")
      .notNull()
      .default(2),
    allowWeekendSubstitution: boolean("allow_weekend_substitution")
      .notNull()
      .default(false),
    payrollLockedUntilDate: date("payroll_locked_until_date"),
    isDefault: boolean("is_default").notNull().default(true),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("work_calendar_policy_single_default")
      .on(table.isDefault)
      .where(sql`${table.isDefault}`),
  ]
)

/**
 * Holiday Calendar Master.
 * Groups holidays by calendar year (e.g., "India National Calendar" for 2026).
 */
export const holidayCalendar = pgTable(
  "holiday_calendar",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    year: integer("year").notNull(),
    countryCode: varchar("country_code", { length: 3 })
      .notNull()
      .default("IND"),
    stateCode: varchar("state_code", { length: 10 }),
    restrictedHolidayQuota: integer("restricted_holiday_quota")
      .notNull()
      .default(2),
    isDefault: boolean("is_default").notNull().default(false),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("holiday_calendar_name_year_idx").on(
      sql`lower(${table.name})`,
      table.year
    ),
    uniqueIndex("holiday_calendar_year_default_idx")
      .on(table.year)
      .where(sql`${table.isDefault}`),
  ]
)

/**
 * Holiday Master Entries.
 * Minimal schema with admin-managed category, single "reason" ("Chhuti Kyu Hai"),
 * default FULL_DAY duration, and optional Restricted Holiday flag.
 */
export const holiday = pgTable(
  "holiday",
  {
    id: uuid().primaryKey().defaultRandom(),
    calendarId: uuid("calendar_id")
      .notNull()
      .references((): AnyPgColumn => holidayCalendar.id, {
        onDelete: "cascade",
      }),
    name: varchar({ length: 150 }).notNull(),
    code: varchar({ length: 50 }).notNull(),
    date: date("date").notNull(),
    category: varchar("category", { length: 50 }).notNull().default("Festival"),
    reason: text("reason").notNull(),
    duration: varchar("duration", { length: 20 })
      .notNull()
      .default(HOLIDAY_DURATION_DEFAULT),
    isOptional: boolean("is_optional").notNull().default(false),
    notifyEmployees: boolean("notify_employees").notNull().default(true),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("holiday_calendar_date_idx").on(table.calendarId, table.date),
    uniqueIndex("holiday_calendar_code_idx").on(
      table.calendarId,
      sql`lower(${table.code})`
    ),
  ]
)

/**
 * Employee Holiday Selection.
 * Tracks which optional / restricted holidays an employee has opted into for a given year.
 */
export const employeeHolidaySelection = pgTable(
  "employee_holiday_selection",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, {
        onDelete: "cascade",
      }),
    holidayId: uuid("holiday_id")
      .notNull()
      .references((): AnyPgColumn => holiday.id, {
        onDelete: "cascade",
      }),
    year: integer("year").notNull(),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("employee_holiday_year_unique_idx").on(
      table.userId,
      table.holidayId,
      table.year
    ),
  ]
)

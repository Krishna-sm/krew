import { z } from "zod"

export const WORK_MODES = ["IN_OFFICE", "REMOTE_WFH"] as const
export const workModeSchema = z.enum(WORK_MODES)
export type WorkMode = z.infer<typeof workModeSchema>

export const DAY_TYPES = ["WORKING_DAY", "WEEK_OFF", "HOLIDAY"] as const
export const dayTypeSchema = z.enum(DAY_TYPES)
export type DayType = z.infer<typeof dayTypeSchema>

export const dayOfWeekSchema = z.number().int().min(0).max(6)

export const timeStringSchema = z
  .string()
  .trim()
  .regex(
    /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/,
    "Invalid time format. Expected HH:mm or HH:mm:ss (24h)"
  )

export const dateStringSchema = z
  .string()
  .trim()
  .regex(
    /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/,
    "Invalid date format. Expected YYYY-MM-DD"
  )

export const monthStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-(?:0[1-9]|1[0-2])$/, "Invalid month format. Expected YYYY-MM")

export const weeklyScheduleDayInputSchema = z
  .object({
    dayOfWeek: dayOfWeekSchema,
    isWorkingDay: z.boolean(),
    workMode: workModeSchema.default("IN_OFFICE"),
    startTime: timeStringSchema.nullable().optional(),
    endTime: timeStringSchema.nullable().optional(),
    graceMinutes: z.number().int().min(0).max(120).default(15),
    alternateSaturdaysOff: z.array(z.number().int().min(1).max(5)).default([]),
  })
  .refine(
    (data) => {
      if (data.isWorkingDay) {
        return Boolean(data.startTime && data.endTime)
      }
      return true
    },
    {
      message: "Start time and end time are required for working days",
      path: ["startTime"],
    }
  )

export type WeeklyScheduleDayInput = z.infer<
  typeof weeklyScheduleDayInputSchema
>

export const weeklyScheduleInputSchema = z
  .object({
    days: z.array(weeklyScheduleDayInputSchema).length(7),
  })
  .refine(
    (data) => {
      const days = new Set(data.days.map((d) => d.dayOfWeek))
      return days.size === 7
    },
    {
      message: "Schedule must contain all 7 days of the week (0 to 6)",
      path: ["days"],
    }
  )

export type WeeklyScheduleInput = z.infer<typeof weeklyScheduleInputSchema>

export const employeeIdParamSchema = z.object({
  id: z.string().uuid("Invalid employee ID"),
})
export type EmployeeIdParam = z.infer<typeof employeeIdParamSchema>

export const calendarMonthQuerySchema = z.object({
  month: monthStringSchema,
})
export type CalendarMonthQuery = z.infer<typeof calendarMonthQuerySchema>

export const dayOverrideInputSchema = z.object({
  date: dateStringSchema,
  isOff: z.boolean().default(false),
  overrideWorkMode: workModeSchema.nullable().optional(),
  overrideStartTime: timeStringSchema.nullable().optional(),
  overrideEndTime: timeStringSchema.nullable().optional(),
  reason: z
    .string()
    .trim()
    .min(3, "Reason must be at least 3 characters")
    .max(500, "Reason cannot exceed 500 characters"),
})
export type DayOverrideInput = z.infer<typeof dayOverrideInputSchema>

export const deleteDayOverrideParamSchema = z.object({
  id: z.string().uuid("Invalid employee ID"),
  date: dateStringSchema,
})
export type DeleteDayOverrideParam = z.infer<
  typeof deleteDayOverrideParamSchema
>

export const bulkScheduleUpdateInputSchema = z
  .object({
    userIds: z
      .array(z.string().uuid("Invalid employee ID"))
      .min(1, "At least one employee must be selected"),
    days: z.array(weeklyScheduleDayInputSchema).length(7).optional(),
    timing: z
      .object({
        startTime: timeStringSchema,
        endTime: timeStringSchema,
        graceMinutes: z.number().int().min(0).max(120).optional(),
      })
      .optional(),
    workModeUpdate: z
      .object({
        dayOfWeek: dayOfWeekSchema,
        workMode: workModeSchema,
      })
      .optional(),
  })
  .refine((data) => Boolean(data.days || data.timing || data.workModeUpdate), {
    message:
      "At least one update property (days, timing, or workModeUpdate) must be specified",
  })

export type BulkScheduleUpdateInput = z.infer<
  typeof bulkScheduleUpdateInputSchema
>

export const resolvedDayScheduleSchema = z.object({
  date: dateStringSchema,
  dayOfWeek: dayOfWeekSchema,
  isWorkingDay: z.boolean(),
  workMode: workModeSchema,
  startTime: timeStringSchema.nullable(),
  endTime: timeStringSchema.nullable(),
  graceMinutes: z.number().int(),
  dayType: dayTypeSchema,
  isOverridden: z.boolean(),
  overrideReason: z.string().optional(),
})

export type ResolvedDaySchedule = z.infer<typeof resolvedDayScheduleSchema>

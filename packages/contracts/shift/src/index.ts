import { z } from "zod"

export const WORK_MODES = ["IN_OFFICE", "REMOTE_WFH"] as const
export const workModeSchema = z.enum(WORK_MODES)
export type WorkMode = z.infer<typeof workModeSchema>
export const WORK_MODE = {
  IN_OFFICE: "IN_OFFICE",
  REMOTE_WFH: "REMOTE_WFH",
} as const

export const SCHEDULE_TYPES = ["WORKING_DAY", "WEEK_OFF"] as const
export const scheduleTypeSchema = z.enum(SCHEDULE_TYPES)
export type ScheduleType = z.infer<typeof scheduleTypeSchema>
export const SCHEDULE_TYPE = {
  WORKING_DAY: "WORKING_DAY",
  WEEK_OFF: "WEEK_OFF",
} as const

export const SCHEDULE_UPDATE_TYPES = ["TIMING", "WORK_MODE"] as const
export const scheduleUpdateTypeSchema = z.enum(SCHEDULE_UPDATE_TYPES)
export type ScheduleUpdateType = z.infer<typeof scheduleUpdateTypeSchema>
export const SCHEDULE_UPDATE_TYPE = {
  TIMING: "TIMING",
  WORK_MODE: "WORK_MODE",
} as const

export const DAY_TYPES = ["WORKING_DAY", "WEEK_OFF", "HOLIDAY"] as const
export const dayTypeSchema = z.enum(DAY_TYPES)
export type DayType = z.infer<typeof dayTypeSchema>
export const DAY_TYPE = {
  WORKING_DAY: "WORKING_DAY",
  WEEK_OFF: "WEEK_OFF",
  HOLIDAY: "HOLIDAY",
} as const

export const dayOfWeekSchema = z.number().int().min(0).max(6)
export type DayOfWeek = z.infer<typeof dayOfWeekSchema>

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

export const dayOverrideFormSchema = z
  .object({
    scheduleType: scheduleTypeSchema,
    workMode: workModeSchema,
    startTime: z.string().trim().nullable().optional(),
    endTime: z.string().trim().nullable().optional(),
    reason: z.string().trim().min(1).min(3).max(500),
  })
  .refine(
    (data) => {
      if (data.scheduleType === SCHEDULE_TYPE.WORKING_DAY) {
        return Boolean(data.startTime && data.startTime.length >= 4)
      }
      return true
    },
    {
      message: "Start time is required for working days.",
      path: ["startTime"],
    }
  )
  .refine(
    (data) => {
      if (data.scheduleType === SCHEDULE_TYPE.WORKING_DAY) {
        return Boolean(data.endTime && data.endTime.length >= 4)
      }
      return true
    },
    {
      message: "End time is required for working days.",
      path: ["endTime"],
    }
  )

export type DayOverrideFormValues = z.input<typeof dayOverrideFormSchema>

export const dayOverrideFormMessages = {
  scheduleType: {
    required: "Please select a schedule type.",
    invalid: "Please select a valid schedule type.",
  },
  workMode: {
    required: "Please select a work mode.",
    invalid: "Please select a valid work mode.",
  },
  startTime: {
    required: "Start time is required for working days.",
    invalid: "Start time is required for working days.",
  },
  endTime: {
    required: "End time is required for working days.",
    invalid: "End time is required for working days.",
  },
  reason: {
    required: "Please provide a reason.",
    tooShort: "Reason must be at least 3 characters.",
    tooLong: "Reason cannot exceed 500 characters.",
    invalid: "Reason must be between 3 and 500 characters.",
  },
} as const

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

export const bulkScheduleUpdateFormSchema = z
  .object({
    updateType: scheduleUpdateTypeSchema,
    startTime: z.string().trim().nullable().optional(),
    endTime: z.string().trim().nullable().optional(),
    graceMinutes: z.number().int().min(0).max(120).optional(),
    selectedDay: z.number().int().min(0).max(6).nullable().optional(),
    selectedWorkMode: workModeSchema.nullable().optional(),
  })
  .refine(
    (data) => {
      if (data.updateType === SCHEDULE_UPDATE_TYPE.TIMING) {
        return Boolean(data.startTime && data.startTime.length >= 4)
      }
      return true
    },
    {
      message: "Start time is required.",
      path: ["startTime"],
    }
  )
  .refine(
    (data) => {
      if (data.updateType === SCHEDULE_UPDATE_TYPE.TIMING) {
        return Boolean(data.endTime && data.endTime.length >= 4)
      }
      return true
    },
    {
      message: "End time is required.",
      path: ["endTime"],
    }
  )
  .refine(
    (data) => {
      if (data.updateType === SCHEDULE_UPDATE_TYPE.WORK_MODE) {
        return data.selectedDay !== null && data.selectedDay !== undefined
      }
      return true
    },
    {
      message: "Target weekday is required.",
      path: ["selectedDay"],
    }
  )
  .refine(
    (data) => {
      if (data.updateType === SCHEDULE_UPDATE_TYPE.WORK_MODE) {
        return Boolean(data.selectedWorkMode)
      }
      return true
    },
    {
      message: "Work mode is required.",
      path: ["selectedWorkMode"],
    }
  )

export type BulkScheduleUpdateFormValues = z.infer<
  typeof bulkScheduleUpdateFormSchema
>

export const bulkScheduleUpdateFormMessages = {
  updateType: {
    required: "Please select an update type.",
    invalid: "Please select an update type.",
  },
  startTime: {
    required: "Start time is required.",
    invalid: "Start time is required.",
  },
  endTime: {
    required: "End time is required.",
    invalid: "End time is required.",
  },
  graceMinutes: {
    tooSmall: "Grace minutes cannot be negative.",
    tooBig: "Grace minutes cannot exceed 120.",
    invalid: "Grace minutes must be between 0 and 120.",
  },
  selectedDay: {
    required: "Please select a target weekday.",
    tooSmall: "Please select a valid weekday.",
    tooBig: "Please select a valid weekday.",
    invalid: "Please select a target weekday.",
  },
  selectedWorkMode: {
    required: "Please select a work mode.",
    invalid: "Please select a work mode.",
  },
} as const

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

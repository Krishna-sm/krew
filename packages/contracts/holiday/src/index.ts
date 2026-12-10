import {
  dayOfWeekSchema,
  isIsoDate,
  isoDateSchema,
  weekdayOccurrenceSchema,
  type IsoDateString,
} from "@krew/infra/date"
import { z } from "zod"

export const HOLIDAY_DURATION_FULL_DAY = "FULL_DAY" as const

export const HOLIDAY_CATEGORIES = [
  "National Statutory",
  "Festival",
  "Company Special",
  "Optional Floating",
  "Emergency",
] as const

export const holidayCategorySchema = z.enum(HOLIDAY_CATEGORIES)
export type HolidayCategory = z.infer<typeof holidayCategorySchema>

export const holidayCodeRegex = /^[A-Za-z0-9_-]+$/

/**
 * Generates a normalized holiday code from a display name and year, e.g. "DIWALI_2026".
 */
export function toHolidayCode(name: string, year: number): string {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40)
  return `${base || "HOLIDAY"}_${year}`
}

export const workCalendarPolicySchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  weeklyOffDays: z.array(dayOfWeekSchema),
  alternateSaturdaysOff: z.array(weekdayOccurrenceSchema),
  restrictedHolidayQuota: z.number().int().min(0).max(30),
  allowWeekendSubstitution: z.boolean(),
  payrollLockedUntilDate: isoDateSchema.nullable(),
  isDefault: z.boolean(),
})

export type WorkCalendarPolicy = z.infer<typeof workCalendarPolicySchema>

export const updateWorkCalendarPolicySchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  weeklyOffDays: z.array(dayOfWeekSchema).max(7),
  alternateSaturdaysOff: z.array(weekdayOccurrenceSchema).max(5),
  restrictedHolidayQuota: z.number().int().min(0).max(30),
  allowWeekendSubstitution: z.boolean(),
  payrollLockedUntilDate: isoDateSchema.nullable(),
})

export type UpdateWorkCalendarPolicyInput = z.input<
  typeof updateWorkCalendarPolicySchema
>
export type UpdateWorkCalendarPolicyOutput = z.output<
  typeof updateWorkCalendarPolicySchema
>

export const holidayCalendarSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  year: z.number().int(),
  countryCode: z.string(),
  stateCode: z.string().nullable(),
  restrictedHolidayQuota: z.number().int().min(0),
  isDefault: z.boolean(),
  holidayCount: z.number().int().min(0).default(0),
})

export type HolidayCalendar = z.infer<typeof holidayCalendarSchema>

export const createHolidayCalendarSchema = z.object({
  name: z.string().trim().min(2).max(100),
  year: z.number().int().min(2020).max(2100),
  countryCode: z
    .string()
    .trim()
    .min(2)
    .max(3)
    .transform((v) => v.toUpperCase())
    .default("IND"),
  stateCode: z
    .string()
    .trim()
    .max(10)
    .transform((v) => v.toUpperCase())
    .nullable()
    .optional(),
  restrictedHolidayQuota: z.number().int().min(0).max(30).default(2),
  isDefault: z.boolean().default(false),
})

export type CreateHolidayCalendarInput = z.input<
  typeof createHolidayCalendarSchema
>
export type CreateHolidayCalendarOutput = z.output<
  typeof createHolidayCalendarSchema
>

export const holidayCalendarIdParamSchema = z.object({
  id: z.string().uuid("Invalid calendar ID"),
})

export const listHolidayCalendarsQuerySchema = z.object({
  year: z.coerce.number().int().min(2020).max(2100).optional(),
})

export type ListHolidayCalendarsQuery = z.output<
  typeof listHolidayCalendarsQuerySchema
>

export const cloneHolidaysParamSchema = z.object({
  id: z.string().uuid("Invalid calendar ID"),
  sourceYear: z.coerce.number().int().min(2020).max(2100),
})

export const cloneHolidaysResponseSchema = z.object({
  targetCalendarId: z.string().uuid(),
  sourceYear: z.number().int(),
  targetYear: z.number().int(),
  createdCount: z.number().int().min(0),
  skippedCount: z.number().int().min(0),
})

export type CloneHolidaysResponse = z.infer<typeof cloneHolidaysResponseSchema>

export const createHolidaySchema = z.object({
  calendarId: z.string().uuid("Invalid calendar ID"),
  name: z.string().trim().min(2).max(150),
  code: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(holidayCodeRegex)
    .transform((v) => v.toUpperCase())
    .optional(),
  date: isoDateSchema,
  category: holidayCategorySchema,
  reason: z.string().trim().min(3).max(1000),
  duration: z
    .literal(HOLIDAY_DURATION_FULL_DAY)
    .default(HOLIDAY_DURATION_FULL_DAY),
  isOptional: z.boolean().default(false),
  notifyEmployees: z.boolean().default(true),
})

export type CreateHolidayInput = z.input<typeof createHolidaySchema>
export type CreateHolidayOutput = z.output<typeof createHolidaySchema>

export const updateHolidaySchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  date: isoDateSchema.optional(),
  category: holidayCategorySchema.optional(),
  reason: z.string().trim().min(3).max(1000).optional(),
  isOptional: z.boolean().optional(),
  notifyEmployees: z.boolean().optional(),
})

export type UpdateHolidayInput = z.input<typeof updateHolidaySchema>
export type UpdateHolidayOutput = z.output<typeof updateHolidaySchema>

export const holidayIdParamSchema = z.object({
  id: z.string().uuid("Invalid holiday ID"),
})

export const listHolidaysQuerySchema = z.object({
  year: z.coerce.number().int().min(2020).max(2100).optional(),
  category: holidayCategorySchema.optional(),
  optionalOnly: z.stringbool().optional(),
  search: z.string().trim().max(100).optional(),
})

export type ListHolidaysQuery = z.output<typeof listHolidaysQuerySchema>

export const holidayResponseSchema = z.object({
  id: z.string().uuid(),
  calendarId: z.string().uuid(),
  name: z.string(),
  code: z.string(),
  date: isoDateSchema,
  category: holidayCategorySchema,
  reason: z.string(),
  duration: z.literal(HOLIDAY_DURATION_FULL_DAY),
  isOptional: z.boolean(),
  notifyEmployees: z.boolean(),
  dayOfWeek: dayOfWeekSchema,
  isWeekendClash: z.boolean(),
  isSubstituted: z.boolean(),
  substitutedDate: isoDateSchema.nullable(),
  isSelectedByUser: z.boolean(),
})

export type HolidayResponse = z.infer<typeof holidayResponseSchema>

export const deleteHolidayResponseSchema = z.object({
  success: z.literal(true),
  holidayId: z.string().uuid(),
})

export type DeleteHolidayResponse = z.infer<typeof deleteHolidayResponseSchema>

export const upcomingHolidaysQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(5),
})

export type UpcomingHolidaysQuery = z.output<typeof upcomingHolidaysQuerySchema>

export const upcomingHolidaySchema = holidayResponseSchema.extend({
  daysUntil: z.number().int().min(0),
})

export type UpcomingHoliday = z.infer<typeof upcomingHolidaySchema>

export const restrictedHolidayPoolResponseSchema = z.object({
  year: z.number().int(),
  quota: z.number().int().min(0),
  usedCount: z.number().int().min(0),
  remainingCount: z.number().int().min(0),
  holidays: z.array(holidayResponseSchema),
})

export type RestrictedHolidayPoolResponse = z.infer<
  typeof restrictedHolidayPoolResponseSchema
>

export const selectRestrictedHolidaySchema = z.object({
  holidayId: z.string().uuid("Invalid holiday ID"),
})

export type SelectRestrictedHolidayInput = z.input<
  typeof selectRestrictedHolidaySchema
>
export type SelectRestrictedHolidayOutput = z.output<
  typeof selectRestrictedHolidaySchema
>

export const restrictedHolidayParamSchema = z.object({
  holidayId: z.string().uuid("Invalid holiday ID"),
})

export const restrictedHolidaySelectionResponseSchema = z.object({
  success: z.literal(true),
  holidayId: z.string().uuid(),
  year: z.number().int(),
  usedCount: z.number().int().min(0),
  quota: z.number().int().min(0),
})

export type RestrictedHolidaySelectionResponse = z.infer<
  typeof restrictedHolidaySelectionResponseSchema
>

export const holidayFormSchema = z.object({
  name: z.string().trim().min(1).min(2).max(150),
  date: z
    .string()
    .trim()
    .min(1)
    .refine((val): val is IsoDateString => isIsoDate(val), {
      message: "Please enter a valid date (YYYY-MM-DD).",
    }),
  category: holidayCategorySchema,
  reason: z.string().trim().min(1).min(3).max(1000),
  isOptional: z.boolean(),
  notifyEmployees: z.boolean(),
})

export type HolidayFormValues = z.infer<typeof holidayFormSchema>

export const holidayFormMessages = {
  name: {
    required: "Holiday name is required.",
    tooShort: "Holiday name must be at least 2 characters.",
    tooLong: "Holiday name cannot exceed 150 characters.",
    invalid: "Please enter a valid holiday name.",
  },
  date: {
    required: "Date is required.",
    invalid: "Please enter a valid date (YYYY-MM-DD).",
  },
  category: {
    required: "Category is required.",
    invalid: "Please select a valid category.",
  },
  reason: {
    required: "Please explain why this holiday exists.",
    tooShort: "Reason must be at least 3 characters.",
    tooLong: "Reason cannot exceed 1000 characters.",
    invalid: "Reason must be between 3 and 1000 characters.",
  },
  isOptional: {
    required: "Required.",
    invalid: "Invalid selection.",
  },
  notifyEmployees: {
    required: "Required.",
    invalid: "Invalid notification preference.",
  },
} as const

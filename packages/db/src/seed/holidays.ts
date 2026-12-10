import { eq } from "drizzle-orm"

import type { Database } from "../index"
import { holiday, holidayCalendar, workCalendarPolicy } from "../schema/holiday"

export interface SeedHolidayEntry {
  name: string
  code: string
  date: string
  category: string
  reason: string
  isOptional: boolean
}

export const DEFAULT_2026_HOLIDAYS: readonly SeedHolidayEntry[] = [
  {
    name: "New Year's Day",
    code: "NEW_YEAR_2026",
    date: "2026-01-01",
    category: "Company Special",
    reason: "Beginning of the 2026 calendar year; company-wide holiday.",
    isOptional: false,
  },
  {
    name: "Makar Sankranti / Pongal",
    code: "MAKAR_SANKRANTI_2026",
    date: "2026-01-14",
    category: "Optional Floating",
    reason:
      "Harvest festival celebrated across India with regional traditions.",
    isOptional: true,
  },
  {
    name: "Republic Day",
    code: "REPUBLIC_DAY_2026",
    date: "2026-01-26",
    category: "National Statutory",
    reason: "Commemorates the adoption of the Constitution of India in 1950.",
    isOptional: false,
  },
  {
    name: "Holi",
    code: "HOLI_2026",
    date: "2026-03-04",
    category: "Festival",
    reason:
      "Festival of colors celebrating spring and the triumph of good over evil.",
    isOptional: false,
  },
  {
    name: "Good Friday",
    code: "GOOD_FRIDAY_2026",
    date: "2026-04-03",
    category: "Optional Floating",
    reason:
      "Christian observance commemorating the crucifixion of Jesus Christ.",
    isOptional: true,
  },
  {
    name: "Independence Day",
    code: "INDEPENDENCE_DAY_2026",
    date: "2026-08-15",
    category: "National Statutory",
    reason: "Marks India's independence in 1947; national statutory holiday.",
    isOptional: false,
  },
  {
    name: "Raksha Bandhan",
    code: "RAKSHA_BANDHAN_2026",
    date: "2026-08-28",
    category: "Optional Floating",
    reason: "Celebrates the bond between siblings across India.",
    isOptional: true,
  },
  {
    name: "Onam",
    code: "ONAM_2026",
    date: "2026-08-26",
    category: "Optional Floating",
    reason: "Annual harvest and cultural festival celebrated in Kerala.",
    isOptional: true,
  },
  {
    name: "Gandhi Jayanti",
    code: "GANDHI_JAYANTI_2026",
    date: "2026-10-02",
    category: "National Statutory",
    reason:
      "Marks the birth anniversary of Mahatma Gandhi; national statutory holiday.",
    isOptional: false,
  },
  {
    name: "Dussehra / Vijayadashami",
    code: "DUSSEHRA_2026",
    date: "2026-10-20",
    category: "Festival",
    reason:
      "Celebrates the victory of Lord Rama over Ravana and dharma over adharma.",
    isOptional: false,
  },
  {
    name: "Diwali / Deepavali",
    code: "DIWALI_2026",
    date: "2026-11-08",
    category: "Festival",
    reason:
      "Festival of lights celebrating the homecoming of Lord Rama and victory of light over darkness.",
    isOptional: false,
  },
  {
    name: "Govardhan Puja",
    code: "GOVARDHAN_PUJA_2026",
    date: "2026-11-09",
    category: "Optional Floating",
    reason:
      "Post-Diwali cultural observance dedicated to gratitude and nature.",
    isOptional: true,
  },
  {
    name: "Guru Nanak Jayanti",
    code: "GURU_NANAK_JAYANTI_2026",
    date: "2026-11-24",
    category: "Optional Floating",
    reason: "Birth anniversary of Guru Nanak Dev Ji, founder of Sikhism.",
    isOptional: true,
  },
  {
    name: "Christmas Day",
    code: "CHRISTMAS_2026",
    date: "2026-12-25",
    category: "Festival",
    reason: "Celebrates the birth of Jesus Christ; year-end festive holiday.",
    isOptional: false,
  },
] as const

export async function seedHolidays(db: Database) {
  let [policy] = await db
    .select()
    .from(workCalendarPolicy)
    .where(eq(workCalendarPolicy.isDefault, true))
    .limit(1)

  if (!policy) {
    ;[policy] = await db
      .insert(workCalendarPolicy)
      .values({
        name: "India Standard Work Calendar",
        weeklyOffDays: [0, 6],
        alternateSaturdaysOff: [],
        restrictedHolidayQuota: 2,
        allowWeekendSubstitution: false,
        isDefault: true,
      })
      .onConflictDoNothing()
      .returning()
  }

  let [calendar] = await db
    .select()
    .from(holidayCalendar)
    .where(eq(holidayCalendar.year, 2026))
    .limit(1)

  if (!calendar) {
    ;[calendar] = await db
      .insert(holidayCalendar)
      .values({
        name: "India National Calendar 2026",
        year: 2026,
        countryCode: "IND",
        restrictedHolidayQuota: 2,
        isDefault: true,
      })
      .onConflictDoNothing()
      .returning()
  }

  if (!calendar) {
    throw new Error("Failed to seed default 2026 holiday calendar")
  }

  await db
    .insert(holiday)
    .values(
      DEFAULT_2026_HOLIDAYS.map((entry) => ({
        calendarId: calendar.id,
        name: entry.name,
        code: entry.code,
        date: entry.date,
        category: entry.category,
        reason: entry.reason,
        duration: "FULL_DAY",
        isOptional: entry.isOptional,
        notifyEmployees: true,
      }))
    )
    .onConflictDoNothing()

  return { policy, calendar }
}

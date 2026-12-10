import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestDatabase, type TestDatabase } from "../testing"
import {
  employeeHolidaySelection,
  holiday,
  holidayCalendar,
  workCalendarPolicy,
} from "./holiday"
import { ROLE_IDS } from "./role"
import { user } from "./user"

let testDb: TestDatabase

beforeAll(async () => {
  testDb = await createTestDatabase()
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

describe("holiday and calendar policy tables", () => {
  it("enforces at most one default work_calendar_policy", async () => {
    await testDb.db.insert(workCalendarPolicy).values({
      name: "Default Policy",
      weeklyOffDays: [0, 6],
      alternateSaturdaysOff: [],
      isDefault: true,
    })

    await expect(
      testDb.db.insert(workCalendarPolicy).values({
        name: "Second Default Policy",
        weeklyOffDays: [0],
        alternateSaturdaysOff: [2, 4],
        isDefault: true,
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "work_calendar_policy_single_default",
      }),
    })
  })

  it("enforces unique (calendar_id, date) on holiday and unique selection per user", async () => {
    const [calendar] = await testDb.db
      .insert(holidayCalendar)
      .values({
        name: "Test Calendar",
        year: 2026,
        isDefault: true,
      })
      .returning()
    if (!calendar) throw new Error("Expected calendar")

    const [createdHoliday] = await testDb.db
      .insert(holiday)
      .values({
        calendarId: calendar.id,
        name: "Diwali",
        code: "DIWALI_2026",
        date: "2026-11-08",
        category: "Festival",
        reason: "Festival of lights",
      })
      .returning()
    if (!createdHoliday) throw new Error("Expected holiday")

    await expect(
      testDb.db.insert(holiday).values({
        calendarId: calendar.id,
        name: "Duplicate Date Holiday",
        code: "DUP_2026",
        date: "2026-11-08",
        category: "Festival",
        reason: "Duplicate date",
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "holiday_calendar_date_idx",
      }),
    })

    const [testUser] = await testDb.db
      .insert(user)
      .values({
        name: "Holiday Picker",
        email: "holiday-picker@example.com",
        phoneNumber: "+15555550199",
        roleId: ROLE_IDS.employee,
      })
      .returning()
    if (!testUser) throw new Error("Expected user")

    await testDb.db.insert(employeeHolidaySelection).values({
      userId: testUser.id,
      holidayId: createdHoliday.id,
      year: 2026,
    })

    await expect(
      testDb.db.insert(employeeHolidaySelection).values({
        userId: testUser.id,
        holidayId: createdHoliday.id,
        year: 2026,
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "employee_holiday_year_unique_idx",
      }),
    })
  })
})

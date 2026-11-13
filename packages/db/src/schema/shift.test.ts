import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestDatabase, type TestDatabase } from "../testing"
import { ROLE_IDS } from "./role"
import {
  employeeDayOverride,
  employeeWeeklySchedule,
  shiftTemplate,
  WORK_MODES,
} from "./shift"
import { user } from "./user"

let testDb: TestDatabase

beforeAll(async () => {
  testDb = await createTestDatabase()
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

describe("shift and schedule tables", () => {
  it("enforces uniqueness on (user_id, day_of_week) in employee_weekly_schedule", async () => {
    const [testUser] = await testDb.db
      .insert(user)
      .values({
        name: "Schedule Test User",
        email: "schedule-test@example.com",
        phoneNumber: "+15555550101",
        roleId: ROLE_IDS.employee,
      })
      .returning()

    if (!testUser) throw new Error("Expected testUser to be defined")

    await testDb.db.insert(employeeWeeklySchedule).values({
      userId: testUser.id,
      dayOfWeek: 1, // Monday
      isWorkingDay: true,
      workMode: WORK_MODES.inOffice,
      startTime: "09:30:00",
      endTime: "18:30:00",
    })

    // Attempting duplicate (userId, dayOfWeek) should reject
    await expect(
      testDb.db.insert(employeeWeeklySchedule).values({
        userId: testUser.id,
        dayOfWeek: 1, // Monday duplicate
        isWorkingDay: false,
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "employee_weekly_schedule_user_day_idx",
      }),
    })
  })

  it("enforces uniqueness on (user_id, date) in employee_day_override", async () => {
    const [testUser] = await testDb.db
      .insert(user)
      .values({
        name: "Override Test User",
        email: "override-test@example.com",
        phoneNumber: "+15555550102",
        roleId: ROLE_IDS.employee,
      })
      .returning()

    if (!testUser) throw new Error("Expected testUser to be defined")

    const targetDate = "2026-11-15"

    await testDb.db.insert(employeeDayOverride).values({
      userId: testUser.id,
      date: targetDate,
      isOff: false,
      overrideWorkMode: WORK_MODES.inOffice,
      reason: "Urgent deployment",
    })

    // Attempting duplicate override on same date should reject
    await expect(
      testDb.db.insert(employeeDayOverride).values({
        userId: testUser.id,
        date: targetDate,
        isOff: true,
        reason: "Different reason",
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "employee_day_override_user_date_idx",
      }),
    })
  })

  it("enforces uniqueness on shift_template code", async () => {
    await testDb.db.insert(shiftTemplate).values({
      name: "General Shift",
      code: "GEN-TEST",
      startTime: "09:30:00",
      endTime: "18:30:00",
    })

    await expect(
      testDb.db.insert(shiftTemplate).values({
        name: "Another General Shift",
        code: "GEN-TEST",
        startTime: "10:00:00",
        endTime: "19:00:00",
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "shift_template_code_unique",
      }),
    })
  })
})

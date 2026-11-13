import { ROLE_IDS, user } from "@krew/db/schema"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestApp, type TestApp } from "../testing"

let t: TestApp
let superAdminCookie: string
let employeeCookie: string
let targetUserId: string

beforeAll(async () => {
  t = await createTestApp()
  superAdminCookie = await t.signInSuperAdmin()
  const emp = await t.userWithRole(ROLE_IDS.employee, "+919876548810")
  employeeCookie = emp.cookie

  // Insert a test user to manage shifts for
  const [createdUser] = await t.db
    .insert(user)
    .values({
      name: "Shift Target Employee",
      email: "shift-target@krew.test",
      phoneNumber: "+919811122233",
      roleId: ROLE_IDS.employee,
    })
    .returning()

  targetUserId = createdUser!.id
}, 30_000)

afterAll(async () => {
  await t.drop()
})

describe("Shift & Calendar API Endpoints (Issue #237)", () => {
  it("GET /api/employees/:id/schedule — returns default 7-day schedule if not configured", async () => {
    const res = await t.request(
      superAdminCookie,
      "GET",
      `/api/employees/${targetUserId}/schedule`
    )
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(Array.isArray(data)).toBe(true)
    expect(data.length).toBe(7)
    // Monday is working by default
    const monday = data.find((d: { dayOfWeek: number }) => d.dayOfWeek === 1)
    expect(monday?.isWorkingDay).toBe(true)
    expect(monday?.workMode).toBe("IN_OFFICE")
  })

  it("PUT /api/employees/:id/schedule — allows admin to update weekly schedule", async () => {
    const customDays = [
      {
        dayOfWeek: 0,
        isWorkingDay: false,
        workMode: "IN_OFFICE",
        graceMinutes: 0,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 1,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "10:00:00",
        endTime: "19:00:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 2,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "10:00:00",
        endTime: "19:00:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 3,
        isWorkingDay: true,
        workMode: "REMOTE_WFH",
        startTime: "10:00:00",
        endTime: "19:00:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 4,
        isWorkingDay: true,
        workMode: "IN_OFFICE",
        startTime: "10:00:00",
        endTime: "19:00:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 5,
        isWorkingDay: true,
        workMode: "REMOTE_WFH",
        startTime: "10:00:00",
        endTime: "19:00:00",
        graceMinutes: 15,
        alternateSaturdaysOff: [],
      },
      {
        dayOfWeek: 6,
        isWorkingDay: false,
        workMode: "IN_OFFICE",
        graceMinutes: 0,
        alternateSaturdaysOff: [],
      },
    ]

    const res = await t.request(
      superAdminCookie,
      "PUT",
      `/api/employees/${targetUserId}/schedule`,
      { days: customDays }
    )
    expect(res.status).toBe(200)
    const updated = await res.json()
    expect(updated.length).toBe(7)
    const wednesday = updated.find(
      (d: { dayOfWeek: number }) => d.dayOfWeek === 3
    )
    expect(wednesday?.workMode).toBe("REMOTE_WFH")
  })

  it("PUT /api/employees/:id/schedule — blocks regular employee with 403 Forbidden", async () => {
    const res = await t.request(
      employeeCookie,
      "PUT",
      `/api/employees/${targetUserId}/schedule`,
      { days: [] }
    )
    expect(res.status).toBe(403)
  })

  it("POST /api/employees/:id/calendar-overrides — sets a single-day override", async () => {
    const res = await t.request(
      superAdminCookie,
      "POST",
      `/api/employees/${targetUserId}/calendar-overrides`,
      {
        date: "2026-11-15",
        isOff: false,
        overrideWorkMode: "IN_OFFICE",
        overrideStartTime: "10:00:00",
        overrideEndTime: "18:00:00",
        reason: "Release hotfix support",
      }
    )
    expect(res.status).toBe(201)
    const override = await res.json()
    expect(override.reason).toBe("Release hotfix support")
    expect(override.date).toBe("2026-11-15")
  })

  it("GET /api/employees/:id/calendar — returns 30 resolved days for November 2026", async () => {
    const res = await t.request(
      superAdminCookie,
      "GET",
      `/api/employees/${targetUserId}/calendar?month=2026-11`
    )
    expect(res.status).toBe(200)
    const days = await res.json()
    expect(Array.isArray(days)).toBe(true)
    expect(days.length).toBe(30)

    // Check overridden Sunday (Nov 15)
    const nov15 = days.find((d: { date: string }) => d.date === "2026-11-15")
    expect(nov15?.isOverridden).toBe(true)
    expect(nov15?.overrideReason).toBe("Release hotfix support")
    expect(nov15?.isWorkingDay).toBe(true)
  })

  it("DELETE /api/employees/:id/calendar-overrides/:date — deletes override and reverts day", async () => {
    const delRes = await t.request(
      superAdminCookie,
      "DELETE",
      `/api/employees/${targetUserId}/calendar-overrides/2026-11-15`
    )
    expect(delRes.status).toBe(200)

    // Verify it is no longer overridden
    const calRes = await t.request(
      superAdminCookie,
      "GET",
      `/api/employees/${targetUserId}/calendar?month=2026-11`
    )
    const days = await calRes.json()
    const nov15 = days.find((d: { date: string }) => d.date === "2026-11-15")
    expect(nov15?.isOverridden).toBe(false)
    expect(nov15?.dayType).toBe("WEEK_OFF")
  })

  it("POST /api/employees/bulk-schedule-update — updates multiple employees atomically", async () => {
    const res = await t.request(
      superAdminCookie,
      "POST",
      "/api/employees/bulk-schedule-update",
      {
        userIds: [targetUserId],
        timing: {
          startTime: "09:00:00",
          endTime: "18:00:00",
          graceMinutes: 20,
        },
      }
    )
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.updatedCount).toBe(1)
  })
})

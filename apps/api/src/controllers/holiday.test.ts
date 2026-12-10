import {
  cloneHolidaysResponseSchema,
  deleteHolidayResponseSchema,
  holidayCalendarSchema,
  holidayResponseSchema,
  restrictedHolidayPoolResponseSchema,
  restrictedHolidaySelectionResponseSchema,
  upcomingHolidaySchema,
  workCalendarPolicySchema,
} from "@krew/contracts-holiday"
import { resolvedDayScheduleSchema } from "@krew/contracts-shift"
import { ROLE_IDS } from "@krew/db/schema"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { z } from "zod"

import { createTestApp, type TestApp } from "../testing"

let t: TestApp
let superAdminCookie: string
let employeeCookie: string
let employeeUserId: string
let calendar2026Id: string

beforeAll(async () => {
  t = await createTestApp()
  superAdminCookie = await t.signInSuperAdmin()
  const emp = await t.userWithRole(ROLE_IDS.employee, "+919876548822")
  employeeCookie = emp.cookie
  employeeUserId = emp.userId
}, 30_000)

afterAll(async () => {
  await t.drop()
})

describe("Holiday Master & Centralized Calendar API", () => {
  it("GET & PUT /api/work-calendar-policy — configures alternate Saturdays and closed period lock", async () => {
    const initialRes = await t.request(
      employeeCookie,
      "GET",
      "/api/work-calendar-policy"
    )
    expect(initialRes.status).toBe(200)
    const initialPolicy = workCalendarPolicySchema.parse(
      await initialRes.json()
    )
    expect(initialPolicy.weeklyOffDays).toEqual([0, 6])

    // Employee cannot update policy
    const forbiddenRes = await t.request(
      employeeCookie,
      "PUT",
      "/api/work-calendar-policy",
      {
        weeklyOffDays: [0],
        alternateSaturdaysOff: [2, 4],
        restrictedHolidayQuota: 2,
        allowWeekendSubstitution: false,
        payrollLockedUntilDate: null,
      }
    )
    expect(forbiddenRes.status).toBe(403)

    // Super admin sets 2nd & 4th Saturday off + quota 1
    const updateRes = await t.request(
      superAdminCookie,
      "PUT",
      "/api/work-calendar-policy",
      {
        weeklyOffDays: [0],
        alternateSaturdaysOff: [2, 4],
        restrictedHolidayQuota: 1,
        allowWeekendSubstitution: false,
        payrollLockedUntilDate: "2026-01-31",
      }
    )
    expect(updateRes.status).toBe(200)
    const updated = workCalendarPolicySchema.parse(await updateRes.json())
    expect(updated.weeklyOffDays).toEqual([0])
    expect(updated.alternateSaturdaysOff).toEqual([2, 4])
    expect(updated.restrictedHolidayQuota).toBe(1)
    expect(updated.payrollLockedUntilDate).toBe("2026-01-31")
  })

  it("POST /api/holiday-calendars & POST /api/holidays — creates calendar, enforces closed period lock, and resolves employee calendar", async () => {
    const createCalRes = await t.request(
      superAdminCookie,
      "POST",
      "/api/holiday-calendars",
      {
        name: "India National 2026",
        year: 2026,
        countryCode: "IND",
        restrictedHolidayQuota: 1,
        isDefault: true,
      }
    )
    expect(createCalRes.status).toBe(201)
    const cal = holidayCalendarSchema.parse(await createCalRes.json())
    calendar2026Id = cal.id

    // Closed period lock (payrollLockedUntilDate = 2026-01-31) blocks Jan 26 creation
    const lockedRes = await t.request(
      superAdminCookie,
      "POST",
      "/api/holidays",
      {
        calendarId: calendar2026Id,
        name: "Republic Day",
        date: "2026-01-26",
        category: "National Statutory",
        reason: "Constitution of India adoption day",
      }
    )
    expect(lockedRes.status).toBe(409)

    // Creating Diwali (2026-11-08) succeeds
    const diwaliRes = await t.request(
      superAdminCookie,
      "POST",
      "/api/holidays",
      {
        calendarId: calendar2026Id,
        name: "Diwali",
        date: "2026-11-08",
        category: "Festival",
        reason: "Festival of lights",
        isOptional: false,
      }
    )
    expect(diwaliRes.status).toBe(201)
    const diwali = holidayResponseSchema.parse(await diwaliRes.json())
    expect(diwali.isWeekendClash).toBe(true) // Sunday

    // Creating a Monday holiday (2026-11-16) resolves dynamically in employee calendar
    const specialRes = await t.request(
      superAdminCookie,
      "POST",
      "/api/holidays",
      {
        calendarId: calendar2026Id,
        name: "Foundation Day",
        date: "2026-11-16",
        category: "Company Special",
        reason: "Annual company anniversary",
        isOptional: false,
      }
    )
    expect(specialRes.status).toBe(201)

    const empCalRes = await t.request(
      superAdminCookie,
      "GET",
      `/api/employees/${employeeUserId}/calendar?month=2026-11`
    )
    expect(empCalRes.status).toBe(200)
    const days = z
      .array(resolvedDayScheduleSchema)
      .parse(await empCalRes.json())
    const nov16 = days.find((d) => d.date === "2026-11-16")
    expect(nov16?.dayType).toBe("HOLIDAY")
    expect(nov16?.holidayName).toBe("Foundation Day")
    expect(nov16?.holidayReason).toBe("Annual company anniversary")

    // Check 2nd Saturday Nov 14 is WEEK_OFF and 1st Saturday Nov 7 is WORKING_DAY via policy propagation
    const nov7 = days.find((d) => d.date === "2026-11-07")
    const nov14 = days.find((d) => d.date === "2026-11-14")
    expect(nov7?.dayType).toBe("WORKING_DAY")
    expect(nov14?.dayType).toBe("WEEK_OFF")
  })

  it("handles restricted holiday selection quota, upcoming holidays, and year-end idempotent cloning", async () => {
    const rh1Res = await t.request(superAdminCookie, "POST", "/api/holidays", {
      calendarId: calendar2026Id,
      name: "Govardhan Puja",
      date: "2026-11-09",
      category: "Optional Floating",
      reason: "Post-Diwali celebration",
      isOptional: true,
    })
    const rh2Res = await t.request(superAdminCookie, "POST", "/api/holidays", {
      calendarId: calendar2026Id,
      name: "Guru Nanak Jayanti",
      date: "2026-11-24",
      category: "Optional Floating",
      reason: "Birth anniversary of Guru Nanak Dev Ji",
      isOptional: true,
    })
    expect(rh1Res.status).toBe(201)
    expect(rh2Res.status).toBe(201)
    const rh1 = holidayResponseSchema.parse(await rh1Res.json())
    const rh2 = holidayResponseSchema.parse(await rh2Res.json())

    // Employee checks pool (quota = 1)
    const poolRes = await t.request(
      employeeCookie,
      "GET",
      "/api/holidays/restricted-pool?year=2026"
    )
    expect(poolRes.status).toBe(200)
    const pool = restrictedHolidayPoolResponseSchema.parse(await poolRes.json())
    expect(pool.quota).toBe(1)
    expect(pool.holidays.length).toBe(2)

    // Employee selects rh1
    const sel1Res = await t.request(
      employeeCookie,
      "POST",
      "/api/holidays/restricted-selection",
      { holidayId: rh1.id }
    )
    expect(sel1Res.status).toBe(200)
    const sel1 = restrictedHolidaySelectionResponseSchema.parse(
      await sel1Res.json()
    )
    expect(sel1.usedCount).toBe(1)

    // Selecting rh2 exceeds quota of 1 -> 409
    const sel2Res = await t.request(
      employeeCookie,
      "POST",
      "/api/holidays/restricted-selection",
      { holidayId: rh2.id }
    )
    expect(sel2Res.status).toBe(409)

    // Upcoming endpoint validates cleanly
    const upcomingRes = await t.request(
      employeeCookie,
      "GET",
      "/api/holidays/upcoming?limit=5"
    )
    expect(upcomingRes.status).toBe(200)
    z.array(upcomingHolidaySchema).parse(await upcomingRes.json())

    // Server-side search filters holidays in DB across name, code, category, reason
    const searchRes = await t.request(
      employeeCookie,
      "GET",
      `/api/holiday-calendars/${calendar2026Id}/holidays?search=govardhan`
    )
    expect(searchRes.status).toBe(200)
    const searchResults = z
      .array(holidayResponseSchema)
      .parse(await searchRes.json())
    expect(searchResults.map((h) => h.name)).toEqual(["Govardhan Puja"])

    const noMatchRes = await t.request(
      employeeCookie,
      "GET",
      `/api/holiday-calendars/${calendar2026Id}/holidays?search=nonexistentholidayxyz`
    )
    expect(noMatchRes.status).toBe(200)
    expect(await noMatchRes.json()).toEqual([])

    // Clone 2026 -> 2027 idempotently
    const cal2027Res = await t.request(
      superAdminCookie,
      "POST",
      "/api/holiday-calendars",
      {
        name: "India National 2027",
        year: 2027,
        isDefault: true,
      }
    )
    expect(cal2027Res.status).toBe(201)
    const cal2027 = holidayCalendarSchema.parse(await cal2027Res.json())

    const clone1Res = await t.request(
      superAdminCookie,
      "POST",
      `/api/holiday-calendars/${cal2027.id}/clone-from/2026`
    )
    expect(clone1Res.status).toBe(200)
    const clone1 = cloneHolidaysResponseSchema.parse(await clone1Res.json())
    expect(clone1.createdCount).toBe(4)
    expect(clone1.skippedCount).toBe(0)

    const clone2Res = await t.request(
      superAdminCookie,
      "POST",
      `/api/holiday-calendars/${cal2027.id}/clone-from/2026`
    )
    expect(clone2Res.status).toBe(200)
    const clone2 = cloneHolidaysResponseSchema.parse(await clone2Res.json())
    expect(clone2.createdCount).toBe(0)
    expect(clone2.skippedCount).toBe(4)

    // Employee cannot delete a holiday; superAdmin can
    const delForbidden = await t.request(
      employeeCookie,
      "DELETE",
      `/api/holidays/${rh2.id}`
    )
    expect(delForbidden.status).toBe(403)

    const delOk = await t.request(
      superAdminCookie,
      "DELETE",
      `/api/holidays/${rh2.id}`
    )
    expect(delOk.status).toBe(200)
    deleteHolidayResponseSchema.parse(await delOk.json())
  })
})

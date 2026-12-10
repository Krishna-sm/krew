import { GRANT_ALL, meResponseSchema } from "@krew/contracts-access-control"
import { department, designation, ROLE_IDS, user } from "@krew/db/schema"
import { DEFAULT_SUPER_ADMIN } from "@krew/db/seed/super-admin"
import { eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestApp, type TestApp } from "../testing"

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
}, 30_000)

afterAll(async () => {
  await t.drop()
})

const getMe = (cookie?: string) =>
  t.app.request("/api/me", { headers: cookie ? { cookie } : {} })

describe("GET /api/me", () => {
  it("rejects a request with no session", async () => {
    const res = await getMe()

    expect(res.status).toBe(401)
    expect(await res.json()).toMatchObject({ code: "UNAUTHORIZED" })
  })

  it("rejects a forged session cookie", async () => {
    const res = await getMe("better-auth.session_token=forged")

    expect(res.status).toBe(401)
  })

  it("returns the super admin's profile, role name and every action as all", async () => {
    const res = await getMe(await t.signInSuperAdmin())

    expect(res.status).toBe(200)
    expect(meResponseSchema.parse(await res.json())).toEqual({
      id: t.superAdmin.id,
      name: t.superAdmin.name,
      email: t.superAdmin.email,
      phoneNumber: DEFAULT_SUPER_ADMIN.phoneNumber,
      designationId: null,
      role: "super_admin",
      manager: null,
      rules: GRANT_ALL,
    })
  })

  it("returns an unlocked role with only its own rules and defaults manager to super_admin when managerId is null", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.manager, "+919822222203")

    const me = meResponseSchema.parse(await (await getMe(cookie)).json())

    expect(me.role).toBe("manager")
    expect(me.manager).toEqual({
      id: t.superAdmin.id,
      name: t.superAdmin.name,
      designation: null,
      department: null,
      email: t.superAdmin.email,
      phoneNumber: DEFAULT_SUPER_ADMIN.phoneNumber,
    })
    expect(me.rules).toEqual({
      departments: { view: ["all"] },
      designations: { view: ["all"] },
      holidays: { view: ["all"] },
    })
  })

  it("returns assigned manager's strictly public details with department and designation", async () => {
    const [dept] = await t.db
      .insert(department)
      .values({
        name: "Platform Engineering",
        code: "PENG",
        slug: "platform-engineering",
      })
      .returning()

    const [desig] = await t.db
      .insert(designation)
      .values({ name: "Engineering Manager", departmentId: dept!.id })
      .returning()

    const [managerRow] = await t.db
      .insert(user)
      .values({
        name: "Priya Nair",
        email: "priya.nair@krew.test",
        emailVerified: true,
        phoneNumber: "+919822222210",
        phoneNumberVerified: true,
        roleId: ROLE_IDS.manager,
        departmentId: dept!.id,
        designationId: desig!.id,
        remark: "Sensitive internal remark",
      })
      .returning()

    const reportPhone = "+919822222211"
    const [reportRow] = await t.db
      .insert(user)
      .values({
        name: "Rohan Mehta",
        email: "rohan.mehta@krew.test",
        phoneNumber: reportPhone,
        roleId: ROLE_IDS.employee,
        departmentId: dept!.id,
        designationId: desig!.id,
        managerId: managerRow!.id,
      })
      .returning()

    const cookie = await t.signIn(reportPhone)
    const res = await getMe(cookie)
    expect(res.status).toBe(200)

    const rawBody = (await res.json()) as Record<string, unknown>
    const me = meResponseSchema.parse(rawBody)

    expect(me.id).toBe(reportRow!.id)
    expect(me.manager).toEqual({
      id: managerRow!.id,
      name: "Priya Nair",
      designation: "Engineering Manager",
      department: "Platform Engineering",
      email: "priya.nair@krew.test",
      phoneNumber: "+919822222210",
    })

    const rawManager = rawBody.manager as Record<string, unknown>
    expect(Object.keys(rawManager).sort()).toEqual([
      "department",
      "designation",
      "email",
      "id",
      "name",
      "phoneNumber",
    ])
  })

  it("rejects a session whose user was archived", async () => {
    const phoneNumber = "+919822222204"
    const { userId, cookie } = await t.userWithRole(
      ROLE_IDS.employee,
      phoneNumber
    )
    await t.db
      .update(user)
      .set({ archivedAt: new Date() })
      .where(eq(user.id, userId))

    const res = await getMe(cookie)

    expect(res.status).toBe(401)
  })

  it("returns 404 for obsolete /api/v1/me when signed in", async () => {
    const res = await t.app.request("/api/v1/me", {
      headers: { cookie: await t.signInSuperAdmin() },
    })

    expect(res.status).toBe(404)
  })
})

import { GRANT_ALL, meResponseSchema } from "@krew/contracts-access-control"
import { ROLE_IDS, user } from "@krew/db/schema"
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

  it("returns the super admin's profile, locked role and every action as all", async () => {
    const res = await getMe(await t.signInSuperAdmin())

    expect(res.status).toBe(200)
    expect(meResponseSchema.parse(await res.json())).toEqual({
      id: t.superAdmin.id,
      name: t.superAdmin.name,
      email: t.superAdmin.email,
      phoneNumber: DEFAULT_SUPER_ADMIN.phoneNumber,
      role: { id: ROLE_IDS.superAdmin, name: "super_admin", locked: true },
      rules: GRANT_ALL,
    })
  })

  it("returns an unlocked role with only its own rules", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.manager, "+919822222203")

    const me = meResponseSchema.parse(await (await getMe(cookie)).json())

    expect(me.role).toEqual({
      id: ROLE_IDS.manager,
      name: "manager",
      locked: false,
    })
    expect(me.rules).toEqual({ departments: { view: ["all"] } })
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

  it("rejects unknown /api routes with 401 when unauthenticated", async () => {
    const res = await t.app.request("/api/unknown")

    expect(res.status).toBe(401)
    expect(await res.json()).toMatchObject({ code: "UNAUTHORIZED" })

    const obsoleteRes = await t.app.request("/api/v1/me")

    expect(obsoleteRes.status).toBe(401)
    expect(await obsoleteRes.json()).toMatchObject({ code: "UNAUTHORIZED" })
  })
})

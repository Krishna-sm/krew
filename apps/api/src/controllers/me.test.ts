import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase, type TestDatabase } from "@krew/db/testing"
import { createAuth } from "@krew/feature-auth/server"
import { createLogger } from "@krew/infra/o11y"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { createApp } from "../app"
import { createServices } from "../services"

const ORIGIN = "http://localhost:3000"

let testDb: TestDatabase
let app: ReturnType<typeof createApp>
const codes: string[] = []

beforeAll(async () => {
  testDb = await createTestDatabase()
  await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
  app = createApp({
    corsOrigins: [ORIGIN],
    serviceVersion: "0.0.0-test",
    auth: createAuth(testDb.db, {
      secret: "test-secret-0123456789abcdef0123456789",
      baseURL: "http://localhost:3001",
      trustedOrigins: [ORIGIN],
      otpSender: { send: async ({ code }) => void codes.push(code) },
    }),
    services: createServices({ db: testDb.db }),
    logger: createLogger("krew-api-test", "fatal"),
  })
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

const post = (path: string, body: unknown) =>
  app.request(`/api/auth${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN },
    body: JSON.stringify(body),
  })

const signIn = async () => {
  const { phoneNumber } = DEFAULT_SUPER_ADMIN
  await post("/phone-number/send-otp", { phoneNumber })
  const res = await post("/phone-number/verify", {
    phoneNumber,
    code: codes.at(-1),
  })
  expect(res.status).toBe(200)
  return res.headers.getSetCookie().join("; ")
}

const getMe = (cookie?: string) =>
  app.request("/api/me", { headers: cookie ? { cookie } : {} })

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

  it("returns only id, name, email, phone number and role", async () => {
    const seeded = await testDb.db.query.user.findFirst({
      where: (user, { eq }) =>
        eq(user.phoneNumber, DEFAULT_SUPER_ADMIN.phoneNumber),
    })

    const res = await getMe(await signIn())

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      id: seeded?.id,
      name: seeded?.name,
      email: seeded?.email,
      phoneNumber: DEFAULT_SUPER_ADMIN.phoneNumber,
      role: "super_admin",
    })
  })

  it("returns 404 for obsolete /api/v1/me when signed in", async () => {
    const res = await app.request("/api/v1/me", {
      headers: { cookie: await signIn() },
    })

    expect(res.status).toBe(404)
  })

  it("rejects unknown /api routes with 401 when unauthenticated", async () => {
    const res = await app.request("/api/unknown")

    expect(res.status).toBe(401)
    expect(await res.json()).toMatchObject({ code: "UNAUTHORIZED" })

    const obsoleteRes = await app.request("/api/v1/me")

    expect(obsoleteRes.status).toBe(401)
    expect(await obsoleteRes.json()).toMatchObject({ code: "UNAUTHORIZED" })
  })
})

import { ROLE_IDS, session, user, verification } from "@krew/db/schema"
import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase, type TestDatabase } from "@krew/db/testing"
import { eq } from "drizzle-orm"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { createAuth, OTP, type Auth } from "./auth"
import type { OtpMessage } from "./otp-sender"

const ORIGIN = "http://localhost:3000"
const BASE = "http://localhost:3001/api/auth"
const PHONE = DEFAULT_SUPER_ADMIN.phoneNumber
const UNKNOWN_PHONE = "+919876543210"

let testDb: TestDatabase
let auth: Auth
const sent: OtpMessage[] = []

beforeAll(async () => {
  testDb = await createTestDatabase()
  auth = createAuth(testDb.db, {
    secret: "test-secret-0123456789abcdef0123456789",
    baseURL: "http://localhost:3001",
    trustedOrigins: [ORIGIN],
    otpSender: {
      send: async (message) => {
        sent.push(message)
      },
    },
  })
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

beforeEach(async () => {
  sent.length = 0
  await testDb.db.delete(verification)
  await testDb.db.delete(user)
  await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
})

const post = (path: string, body: unknown, headers: HeadersInit = {}) =>
  auth.handler(
    new Request(`${BASE}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: ORIGIN,
        ...headers,
      },
      body: JSON.stringify(body),
    })
  )

const sendOtp = (phoneNumber: string) =>
  post("/phone-number/send-otp", { phoneNumber })

const verify = (phoneNumber: string, code: string) =>
  post("/phone-number/verify", { phoneNumber, code })

const lastCode = () => {
  const message = sent.at(-1)
  if (!message) throw new Error("no OTP was sent")
  return message.code
}

const wrongCode = (code: string) => (code === "000000" ? "111111" : "000000")

describe("send OTP", () => {
  it("sends a 6-digit code to the seeded super admin", async () => {
    const res = await sendOtp(PHONE)

    expect(res.status).toBe(200)
    expect(sent).toHaveLength(1)
    expect(sent[0]?.phoneNumber).toBe(PHONE)
    expect(sent[0]?.code).toMatch(new RegExp(`^\\d{${OTP.length}}$`))
  })

  it("never puts the code in the response", async () => {
    const res = await sendOtp(PHONE)
    expect(await res.text()).not.toContain(lastCode())
  })

  it("refuses an unknown number, sends nothing and stores nothing", async () => {
    const res = await sendOtp(UNKNOWN_PHONE)

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "NO_ACCOUNT_FOR_PHONE" })
    expect(sent).toHaveLength(0)
    expect(await testDb.db.select().from(verification)).toHaveLength(0)
  })

  it("refuses the national form of a registered number", async () => {
    const res = await sendOtp("9988776655")

    expect(res.status).toBe(400)
    expect(sent).toHaveLength(0)
  })

  it("refuses an archived user", async () => {
    await testDb.db
      .update(user)
      .set({ archivedAt: new Date() })
      .where(eq(user.phoneNumber, PHONE))

    const res = await sendOtp(PHONE)

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "NO_ACCOUNT_FOR_PHONE" })
  })
})

describe("verify OTP", () => {
  it("signs in with the right code and the session carries the role id", async () => {
    await sendOtp(PHONE)

    const res = await verify(PHONE, lastCode())

    expect(res.status).toBe(200)
    const cookie = res.headers.get("set-cookie")
    expect(cookie).toContain("better-auth.session_token")

    const sessionRes = await auth.handler(
      new Request(`${BASE}/get-session`, {
        headers: { cookie: cookie ?? "" },
      })
    )
    expect(await sessionRes.json()).toMatchObject({
      user: {
        phoneNumber: PHONE,
        phoneNumberVerified: true,
        roleId: ROLE_IDS.superAdmin,
        name: DEFAULT_SUPER_ADMIN.name,
      },
    })
  })

  it("consumes the code: it cannot sign in twice", async () => {
    await sendOtp(PHONE)
    const code = lastCode()
    await verify(PHONE, code)

    const again = await verify(PHONE, code)

    expect(again.status).toBe(400)
  })

  it("rejects a wrong code without a session", async () => {
    await sendOtp(PHONE)

    const res = await verify(PHONE, wrongCode(lastCode()))

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "INVALID_OTP" })
    expect(res.headers.get("set-cookie")).toBeNull()
    expect(await testDb.db.select().from(session)).toHaveLength(0)
  })

  it(`locks the code after ${OTP.allowedAttempts} wrong attempts, even for the right code`, async () => {
    await sendOtp(PHONE)
    const code = lastCode()
    for (let i = 0; i < OTP.allowedAttempts; i++) {
      await verify(PHONE, wrongCode(code))
    }

    const res = await verify(PHONE, code)

    expect(res.status).toBe(403)
    expect(await res.json()).toMatchObject({ code: "TOO_MANY_ATTEMPTS" })
  })

  it("rejects an expired code", async () => {
    await sendOtp(PHONE)
    await testDb.db
      .update(verification)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(verification.identifier, PHONE))

    const res = await verify(PHONE, lastCode())

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "OTP_EXPIRED" })
  })

  it("issues codes that expire after the OTP window", async () => {
    const before = Date.now()
    await sendOtp(PHONE)

    const [row] = await testDb.db.select().from(verification)
    const window = (row?.expiresAt.getTime() ?? 0) - before
    expect(window).toBeGreaterThan((OTP.expiresInSeconds - 5) * 1000)
    expect(window).toBeLessThanOrEqual((OTP.expiresInSeconds + 5) * 1000)
  })

  it("refuses an unknown number and never creates a user", async () => {
    const res = await verify(UNKNOWN_PHONE, "123456")

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "NO_ACCOUNT_FOR_PHONE" })
    expect(
      await testDb.db
        .select()
        .from(user)
        .where(eq(user.phoneNumber, UNKNOWN_PHONE))
    ).toHaveLength(0)
  })
})

describe("closed endpoints", () => {
  it.each([
    [
      "/sign-up/email",
      { email: "a@krew.app", password: "password123", name: "A" },
    ],
    ["/sign-in/email", { email: DEFAULT_SUPER_ADMIN.email, password: "x" }],
    ["/sign-in/phone-number", { phoneNumber: PHONE, password: "x" }],
    ["/phone-number/request-password-reset", { phoneNumber: PHONE }],
  ])("%s is not served", async (path, body) => {
    const res = await post(path, body)

    expect(res.status).toBe(404)
    expect(sent).toHaveLength(0)
  })

  it("does not let a signed-in user change their own role", async () => {
    await sendOtp(PHONE)
    const cookie = (await verify(PHONE, lastCode())).headers.get("set-cookie")

    const res = await post(
      "/update-user",
      { roleId: ROLE_IDS.employee },
      { cookie: cookie ?? "" }
    )

    expect(res.status).toBe(400)
    const [row] = await testDb.db
      .select({ roleId: user.roleId })
      .from(user)
      .where(eq(user.phoneNumber, PHONE))
    expect(row?.roleId).toBe(ROLE_IDS.superAdmin)
  })
})

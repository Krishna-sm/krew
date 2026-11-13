import { ROLE_IDS, user, verification } from "@krew/db/schema"
import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase, type TestDatabase } from "@krew/db/testing"
import type { EmailMessage, EmailSender } from "@krew/email"
import { DomainError } from "@krew/infra/errors"
import { eq } from "drizzle-orm"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { createAuth, OTP, type Auth } from "./auth"
import { createEmailOtpSender } from "./otp-sender"

const ORIGIN = "http://localhost:3000"
const BASE = "http://localhost:3001/api/auth"
const PHONE = DEFAULT_SUPER_ADMIN.phoneNumber
const UNKNOWN_PHONE = "+919876543210"

let testDb: TestDatabase
let auth: Auth
const outbox: EmailMessage[] = []
let failNextSend = false

const fakeEmailSender: EmailSender = {
  send: async (message) => {
    if (failNextSend) {
      failNextSend = false
      throw new DomainError("EMAIL_SEND_FAILED", "SMTP is down")
    }
    outbox.push(message)
  },
}

beforeAll(async () => {
  testDb = await createTestDatabase()
  auth = createAuth(testDb.db, {
    secret: "email-otp-secret-0123456789abcdef0123",
    baseURL: "http://localhost:3001",
    trustedOrigins: [ORIGIN],
    otpSender: createEmailOtpSender(testDb.db, fakeEmailSender),
  })
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

beforeEach(async () => {
  outbox.length = 0
  failNextSend = false
  await testDb.db.delete(verification)
  await testDb.db.delete(user)
  await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
})

const post = (path: string, body: unknown) =>
  auth.handler(
    new Request(`${BASE}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify(body),
    })
  )

const sendOtp = (phoneNumber: string) =>
  post("/phone-number/send-otp", { phoneNumber })

const lastEmailedCode = () => {
  const message = outbox.at(-1)
  if (!message) throw new Error("no OTP email was sent")
  return message.props.code
}

describe("sign-in with the email OTP channel", () => {
  it("emails the code to the address stored for that phone number", async () => {
    const res = await sendOtp(PHONE)

    expect(res.status).toBe(200)
    expect(outbox).toEqual([
      {
        to: DEFAULT_SUPER_ADMIN.email,
        template: "otp-code",
        props: {
          name: DEFAULT_SUPER_ADMIN.name,
          code: expect.stringMatching(new RegExp(`^\\d{${OTP.length}}$`)),
          expiresInMinutes: OTP.expiresInSeconds / 60,
        },
      },
    ])
  })

  it("signs in with the emailed code", async () => {
    await sendOtp(PHONE)

    const res = await post("/phone-number/verify", {
      phoneNumber: PHONE,
      code: lastEmailedCode(),
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      user: {
        email: DEFAULT_SUPER_ADMIN.email,
        roleId: ROLE_IDS.superAdmin,
      },
    })
  })

  it("follows the email when the user's address changes", async () => {
    await testDb.db
      .update(user)
      .set({ email: "new-address@krew.app" })
      .where(eq(user.phoneNumber, PHONE))

    await sendOtp(PHONE)

    expect(outbox.map((message) => message.to)).toEqual([
      "new-address@krew.app",
    ])
  })

  it("never puts the code in the response", async () => {
    const res = await sendOtp(PHONE)
    expect(await res.text()).not.toContain(lastEmailedCode())
  })

  it("refuses an unknown number and emails nobody", async () => {
    const res = await sendOtp(UNKNOWN_PHONE)

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "NO_ACCOUNT_FOR_PHONE" })
    expect(outbox).toHaveLength(0)
  })

  it("refuses an archived user and emails nobody", async () => {
    await testDb.db
      .update(user)
      .set({ archivedAt: new Date() })
      .where(eq(user.phoneNumber, PHONE))

    const res = await sendOtp(PHONE)

    expect(res.status).toBe(400)
    expect(outbox).toHaveLength(0)
  })

  it("fails the send when the email cannot be delivered", async () => {
    failNextSend = true

    const res = await sendOtp(PHONE)

    expect(res.ok).toBe(false)
    expect(outbox).toHaveLength(0)
  })
})

describe("createEmailOtpSender", () => {
  it("throws NO_ACCOUNT_FOR_PHONE when no active user has the number", async () => {
    const sender = createEmailOtpSender(testDb.db, fakeEmailSender)

    await expect(
      sender.send({ phoneNumber: UNKNOWN_PHONE, code: "123456" })
    ).rejects.toMatchObject({
      name: "NotFoundError",
      code: "NO_ACCOUNT_FOR_PHONE",
    })
    expect(outbox).toHaveLength(0)
  })
})

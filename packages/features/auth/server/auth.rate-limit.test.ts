import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase, type TestDatabase } from "@krew/db/testing"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import type { Auth } from "./auth"

// better-auth reads NODE_ENV once at import and only rate-limits in production.
vi.hoisted(() => {
  process.env.NODE_ENV = "production"
})

const ORIGIN = "http://localhost:3000"
const BASE = "http://localhost:3001/api/auth"

let testDb: TestDatabase
let auth: Auth

beforeAll(async () => {
  testDb = await createTestDatabase()
  await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
  const { createAuth } = await import("./auth")
  auth = createAuth(testDb.db, {
    secret: "rate-limit-secret-0123456789abcdef0123",
    baseURL: "http://localhost:3001",
    trustedOrigins: [ORIGIN],
    otpSender: { send: async () => {} },
  })
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

const fromClient = (path: string, ip: string, body?: unknown) =>
  auth.handler(
    new Request(`${BASE}${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        "content-type": "application/json",
        origin: ORIGIN,
        "x-forwarded-for": ip,
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  )

describe("createAuth rate limiting", () => {
  it("allows 3 OTP sends per client per 10 minutes", async () => {
    const send = (ip: string) =>
      fromClient("/phone-number/send-otp", ip, {
        phoneNumber: DEFAULT_SUPER_ADMIN.phoneNumber,
      })

    for (let i = 0; i < 3; i++)
      expect((await send("198.51.100.1")).status).toBe(200)
    expect((await send("198.51.100.1")).status).toBe(429)
    expect((await send("198.51.100.2")).status).toBe(200)
  })

  it("never rate-limits reading the session", async () => {
    const statuses = new Set<number>()
    for (let i = 0; i < 150; i++) {
      statuses.add((await fromClient("/get-session", "203.0.113.7")).status)
    }
    expect([...statuses]).toEqual([200])
  })
})

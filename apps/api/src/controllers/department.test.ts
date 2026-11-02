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

const postAuth = (path: string, body: unknown) =>
  app.request(`/api/auth${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN },
    body: JSON.stringify(body),
  })

const signInSuperAdmin = async () => {
  const { phoneNumber } = DEFAULT_SUPER_ADMIN
  await postAuth("/phone-number/send-otp", { phoneNumber })
  const res = await postAuth("/phone-number/verify", {
    phoneNumber,
    code: codes.at(-1),
  })
  expect(res.status).toBe(200)
  return res.headers.getSetCookie().join("; ")
}

describe("Department API Routes", () => {
  describe("Authentication & Authorization", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const getRes = await app.request("/api/departments")
      expect(getRes.status).toBe(401)

      const postRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "HR", code: "HR" }),
      })
      expect(postRes.status).toBe(401)
    })
  })

  describe("POST /api/departments", () => {
    it("creates a new department and auto-generates slug", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie,
        },
        body: JSON.stringify({
          name: "DevOps & Cloud",
          code: "devops",
          description: "Infrastructure engineering",
        }),
      })

      expect(res.status).toBe(201)
      const data = await res.json()
      expect(data).toMatchObject({
        name: "DevOps & Cloud",
        code: "DEVOPS",
        slug: "devops-cloud",
        description: "Infrastructure engineering",
      })
    })

    it("rejects creation with invalid input (400)", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie,
        },
        body: JSON.stringify({
          name: "A",
          code: "DEV@OPS",
        }),
      })

      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.code).toBe("INVALID_DEPARTMENT_INPUT")
    })

    it("rejects duplicate department name or code (409)", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie,
        },
        body: JSON.stringify({
          name: "devops & cloud",
          code: "DEVOPS2",
        }),
      })

      expect(res.status).toBe(409)
      const data = await res.json()
      expect(data.code).toBe("DEPARTMENT_NAME_EXISTS")
    })
  })

  describe("GET /api/departments", () => {
    it("lists active departments with member counts", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments", {
        headers: { cookie },
      })

      expect(res.status).toBe(200)
      const list = await res.json()
      expect(Array.isArray(list)).toBe(true)
      expect(list.some((d: { code: string }) => d.code === "DEVOPS")).toBe(true)
    })

    it("supports search query filter", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments?search=devops", {
        headers: { cookie },
      })

      expect(res.status).toBe(200)
      const list = await res.json()
      expect(list.length).toBeGreaterThanOrEqual(1)
      expect(list[0].code).toBe("DEVOPS")
    })
  })

  describe("GET /api/departments/:identifier", () => {
    it("fetches department by slug", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments/devops-cloud", {
        headers: { cookie },
      })

      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.code).toBe("DEVOPS")
    })

    it("returns 404 for nonexistent department", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments/nonexistent-dept", {
        headers: { cookie },
      })

      expect(res.status).toBe(404)
    })
  })

  describe("PATCH /api/departments/:id", () => {
    it("updates name and auto-syncs slug", async () => {
      const cookie = await signInSuperAdmin()

      // Create a department first
      const createRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Programming",
          code: "prog",
        }),
      })
      const created = await createRes.json()

      // Update its name
      const patchRes = await app.request(`/api/departments/${created.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Software Engineering",
        }),
      })

      expect(patchRes.status).toBe(200)
      const updated = await patchRes.json()
      expect(updated.name).toBe("Software Engineering")
      expect(updated.slug).toBe("software-engineering")
    })
  })

  describe("POST /api/departments/:id/archive", () => {
    it("archives a department with a valid remark", async () => {
      const cookie = await signInSuperAdmin()

      const createRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Temporary Dept",
          code: "TEMP",
        }),
      })
      const created = await createRes.json()

      const archiveRes = await app.request(
        `/api/departments/${created.id}/archive`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie },
          body: JSON.stringify({
            remark: "Merged into Core Engineering",
          }),
        }
      )

      expect(archiveRes.status).toBe(200)
      expect(await archiveRes.json()).toEqual({ success: true })

      // Active list should not include it anymore
      const listRes = await app.request("/api/departments", {
        headers: { cookie },
      })
      const list = await listRes.json()
      expect(list.some((d: { id: string }) => d.id === created.id)).toBe(false)
    })

    it("rejects archive when remark is missing (400)", async () => {
      const cookie = await signInSuperAdmin()

      const createRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Another Temp",
          code: "TEMP2",
        }),
      })
      const created = await createRes.json()

      const archiveRes = await app.request(
        `/api/departments/${created.id}/archive`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie },
          body: JSON.stringify({ remark: "" }),
        }
      )

      expect(archiveRes.status).toBe(400)
      const data = await archiveRes.json()
      expect(data.code).toBe("INVALID_ARCHIVE_INPUT")
    })
  })
})

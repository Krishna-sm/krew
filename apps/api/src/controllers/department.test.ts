import {
  archiveDepartmentResponseSchema,
  departmentListResponseSchema,
  departmentMembersResponseSchema,
  departmentResponseSchema,
  transferMembersResponseSchema,
  unarchiveDepartmentResponseSchema,
} from "@krew/contracts-department"
import { department } from "@krew/db/schema"
import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase, type TestDatabase } from "@krew/db/testing"
import { createAuth } from "@krew/feature-auth/server"
import { createLogger } from "@krew/infra/o11y"
import { eq } from "drizzle-orm"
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
      const data = departmentResponseSchema.parse(await res.json())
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
      expect(data).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "json" },
      })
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
      const list = departmentListResponseSchema.parse(await res.json())
      expect(list.some((d) => d.code === "DEVOPS")).toBe(true)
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
      const data = departmentResponseSchema.parse(await res.json())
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

      const createRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Programming",
          code: "prog",
        }),
      })
      const created = await createRes.json()

      const patchRes = await app.request(`/api/departments/${created.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Software Engineering",
        }),
      })

      expect(patchRes.status).toBe(200)
      const updated = departmentResponseSchema.parse(await patchRes.json())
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
      expect(
        archiveDepartmentResponseSchema.parse(await archiveRes.json())
      ).toEqual({ success: true })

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
      expect(data).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "json" },
      })
    })

    it("rejects creating department with same name as an archived department (409)", async () => {
      const cookie = await signInSuperAdmin()

      const createRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Unique Archived",
          code: "UNIQ",
        }),
      })
      const created = await createRes.json()

      await app.request(`/api/departments/${created.id}/archive`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ remark: "Archiving for uniqueness test" }),
      })

      const duplicateRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Unique Archived",
          code: "UNIQ2",
        }),
      })

      expect(duplicateRes.status).toBe(409)
      const err = await duplicateRes.json()
      expect(err.code).toBe("DEPARTMENT_NAME_EXISTS")
    })
  })

  describe("POST /api/departments/:id/unarchive", () => {
    it("unarchives an archived department", async () => {
      const cookie = await signInSuperAdmin()

      const createRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Revivable Dept",
          code: "REV",
        }),
      })
      const created = await createRes.json()

      await app.request(`/api/departments/${created.id}/archive`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ remark: "Temporarily down" }),
      })

      const unarchiveRes = await app.request(
        `/api/departments/${created.id}/unarchive`,
        {
          method: "POST",
          headers: { cookie },
        }
      )

      expect(unarchiveRes.status).toBe(200)
      expect(
        unarchiveDepartmentResponseSchema.parse(await unarchiveRes.json())
      ).toEqual({ success: true })

      const getRes = await app.request(`/api/departments/${created.id}`, {
        headers: { cookie },
      })
      const dept = await getRes.json()
      expect(dept.archivedAt).toBeNull()
      expect(dept.remark).toBeNull()
    })

    it("rejects unarchiving with 409 when an active department already has that name", async () => {
      const cookie = await signInSuperAdmin()

      const createRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Collision Test Dept",
          code: "COLL1",
        }),
      })
      const created = await createRes.json()

      await app.request(`/api/departments/${created.id}/archive`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ remark: "Archiving for collision test" }),
      })

      // Create a second active department with a different code
      const secondRes = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          name: "Second Active Dept",
          code: "COLL2",
        }),
      })
      const second = await secondRes.json()

      // Rename second active department directly or simulate active name collision
      await testDb.db
        .update(department)
        .set({ name: "Collision Test Dept" })
        .where(eq(department.id, second.id))

      const unarchiveRes = await app.request(
        `/api/departments/${created.id}/unarchive`,
        {
          method: "POST",
          headers: { cookie },
        }
      )

      expect(unarchiveRes.status).toBe(409)
      const err = await unarchiveRes.json()
      expect(err.code).toBe("DEPARTMENT_NAME_EXISTS")
    })
  })

  describe("POST /api/departments/transfer and GET /:identifier/members", () => {
    it("moves users into a department and lists them as members", async () => {
      const cookie = await signInSuperAdmin()
      const me = await (
        await app.request("/api/me", { headers: { cookie } })
      ).json()

      const created = departmentResponseSchema.parse(
        await (
          await app.request("/api/departments", {
            method: "POST",
            headers: { "content-type": "application/json", cookie },
            body: JSON.stringify({ name: "Leadership", code: "LEAD" }),
          })
        ).json()
      )

      const transferRes = await app.request("/api/departments/transfer", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          targetDepartmentId: created.id,
          userIds: [me.id],
        }),
      })
      expect(transferRes.status).toBe(200)
      expect(
        transferMembersResponseSchema.parse(await transferRes.json())
      ).toEqual({ transferredCount: 1 })

      const membersRes = await app.request(
        `/api/departments/${created.slug}/members`,
        { headers: { cookie } }
      )
      expect(membersRes.status).toBe(200)
      const members = departmentMembersResponseSchema.parse(
        await membersRes.json()
      )
      expect(members.map((m) => m.id)).toEqual([me.id])
    })
  })

  describe("Input validation", () => {
    it("rejects a malformed JSON body (400)", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: "{ not json",
      })

      expect(res.status).toBe(400)
      expect(await res.json()).toMatchObject({ code: "INVALID_INPUT" })
    })

    it("rejects a body that is not sent as JSON (400)", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments", {
        method: "POST",
        headers: { cookie },
        body: JSON.stringify({ name: "Finance", code: "FIN" }),
      })

      expect(res.status).toBe(400)
      expect(await res.json()).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "json" },
      })
    })

    it("rejects a non-uuid :id (400)", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments/not-a-uuid", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ name: "Anything" }),
      })

      expect(res.status).toBe(400)
      expect(await res.json()).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "param" },
      })
    })

    it("rejects an :identifier that is neither a uuid nor a slug (400)", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments/not%20a%20slug!", {
        headers: { cookie },
      })

      expect(res.status).toBe(400)
      expect(await res.json()).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "param" },
      })
    })

    it("treats includeArchived=false as false and includeArchived=true as true", async () => {
      const cookie = await signInSuperAdmin()
      const list = async (includeArchived: string) =>
        departmentListResponseSchema.parse(
          await (
            await app.request(
              `/api/departments?includeArchived=${includeArchived}`,
              { headers: { cookie } }
            )
          ).json()
        )

      const archived = (d: { archivedAt: string | null }) =>
        d.archivedAt !== null
      expect((await list("false")).some(archived)).toBe(false)
      expect((await list("true")).some(archived)).toBe(true)
    })

    it("rejects an includeArchived value that is not a boolean (400)", async () => {
      const cookie = await signInSuperAdmin()
      const res = await app.request("/api/departments?includeArchived=maybe", {
        headers: { cookie },
      })

      expect(res.status).toBe(400)
      expect(await res.json()).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "query" },
      })
    })
  })
})

import {
  archiveDepartmentResponseSchema,
  departmentListResponseSchema,
  departmentMembersResponseSchema,
  departmentResponseSchema,
  transferMembersResponseSchema,
  unarchiveDepartmentResponseSchema,
} from "@krew/contracts-department"
import { designationSummaryResponseSchema } from "@krew/contracts-designation"
import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase, type TestDatabase } from "@krew/db/testing"
import { noReleaseProvider } from "@krew/feature-app-release/server"
import { createAuth } from "@krew/feature-auth/server"
import { createLogger } from "@krew/infra/o11y"
import { testClient } from "hono/testing"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { z } from "zod"

import { createApp } from "../app"
import { createServices } from "../services"

const ORIGIN = "http://localhost:3000"

const errorBody = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.string(), z.unknown()).optional(),
})

const createClient = (app: ReturnType<typeof createApp>, cookie?: string) =>
  testClient(app, undefined, undefined, {
    headers: cookie ? { cookie } : {},
  })

let testDb: TestDatabase
let anonymous: ReturnType<typeof createClient>
let api: ReturnType<typeof createClient>
let cookie: string

beforeAll(async () => {
  const codes: string[] = []
  testDb = await createTestDatabase()
  await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
  const auth = createAuth(testDb.db, {
    secret: "test-secret-0123456789abcdef0123456789",
    baseURL: "http://localhost:3001",
    trustedOrigins: [ORIGIN],
    otpSender: { send: async ({ code }) => void codes.push(code) },
  })
  const app = createApp({
    corsOrigins: [ORIGIN],
    serviceVersion: "0.0.0-test",
    auth,
    services: createServices({
      db: testDb.db,
      releaseProvider: noReleaseProvider,
    }),
    logger: createLogger("krew-api-test", "fatal"),
  })

  const { phoneNumber } = DEFAULT_SUPER_ADMIN
  await auth.api.sendPhoneNumberOTP({ body: { phoneNumber } })
  const code = codes.at(-1)
  if (!code) throw new Error("department.test: no OTP was sent")
  const { headers } = await auth.api.verifyPhoneNumber({
    body: { phoneNumber, code },
    returnHeaders: true,
  })
  cookie = headers.getSetCookie().join("; ")

  anonymous = createClient(app)
  api = createClient(app, cookie)
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

const createDepartment = async (name: string, code: string) => {
  const res = await api.api.departments.$post({ json: { name, code } })
  expect(res.status).toBe(201)
  return departmentResponseSchema.parse(await res.json())
}

const archive = (id: string, remark: string) =>
  api.api.departments[":id"].archive.$post({ param: { id }, json: { remark } })

describe("Department API", () => {
  describe("authentication", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const list = await anonymous.api.departments.$get({ query: {} })
      expect(list.status).toBe(401)

      const create = await anonymous.api.departments.$post({
        json: { name: "HR", code: "HR" },
      })
      expect(create.status).toBe(401)
    })
  })

  describe("create", () => {
    it("creates a department and derives its slug", async () => {
      const res = await api.api.departments.$post({
        json: {
          name: "DevOps & Cloud",
          code: "devops",
          description: "Infrastructure engineering",
        },
      })

      expect(res.status).toBe(201)
      expect(departmentResponseSchema.parse(await res.json())).toMatchObject({
        name: "DevOps & Cloud",
        code: "DEVOPS",
        slug: "devops-cloud",
        description: "Infrastructure engineering",
      })
    })

    it("rejects invalid input (400)", async () => {
      const res = await api.api.departments.$post({
        json: { name: "A", code: "DEV@OPS" },
      })

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "json" },
      })
    })

    it("rejects a duplicate name, case-insensitively (409)", async () => {
      const res = await api.api.departments.$post({
        json: { name: "devops & cloud", code: "DEVOPS2" },
      })

      expect(res.status).toBe(409)
      expect(errorBody.parse(await res.json()).code).toBe(
        "DEPARTMENT_NAME_EXISTS"
      )
    })

    it("rejects the name of an archived department (409)", async () => {
      const created = await createDepartment("Unique Archived", "UNIQ")
      await archive(created.id, "Archiving for uniqueness test")

      const res = await api.api.departments.$post({
        json: { name: "Unique Archived", code: "UNIQ2" },
      })

      expect(res.status).toBe(409)
      expect(errorBody.parse(await res.json()).code).toBe(
        "DEPARTMENT_NAME_EXISTS"
      )
    })
  })

  describe("list", () => {
    it("lists active departments", async () => {
      const res = await api.api.departments.$get({ query: {} })

      expect(res.status).toBe(200)
      const list = departmentListResponseSchema.parse(await res.json())
      expect(list.some((d) => d.code === "DEVOPS")).toBe(true)
    })

    it("filters by search", async () => {
      const res = await api.api.departments.$get({
        query: { search: "devops" },
      })

      expect(res.status).toBe(200)
      const list = departmentListResponseSchema.parse(await res.json())
      expect(list[0]?.code).toBe("DEVOPS")
    })

    it("reads includeArchived=false as false and includeArchived=true as true", async () => {
      const list = async (includeArchived: string) => {
        const res = await api.api.departments.$get({
          query: { includeArchived },
        })
        return departmentListResponseSchema.parse(await res.json())
      }
      const archived = (d: { archivedAt: string | null }) =>
        d.archivedAt !== null

      expect((await list("false")).some(archived)).toBe(false)
      expect((await list("true")).some(archived)).toBe(true)
    })

    it("rejects an includeArchived that is not a boolean (400)", async () => {
      const res = await api.api.departments.$get({
        query: { includeArchived: "maybe" },
      })

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "query" },
      })
    })
  })

  describe("get", () => {
    it("fetches a department by slug", async () => {
      const res = await api.api.departments.slug[":slug"].$get({
        param: { slug: "devops-cloud" },
      })

      expect(res.status).toBe(200)
      expect(departmentResponseSchema.parse(await res.json()).code).toBe(
        "DEVOPS"
      )
    })

    it("fetches a department by id", async () => {
      const dept = await createDepartment("Id Fetch", "IDF")
      const res = await api.api.departments[":id"].$get({
        param: { id: dept.id },
      })

      expect(res.status).toBe(200)
      expect(departmentResponseSchema.parse(await res.json()).code).toBe("IDF")
    })

    it("returns 404 for an unknown department id or slug", async () => {
      const slugRes = await api.api.departments.slug[":slug"].$get({
        param: { slug: "nonexistent-dept" },
      })
      expect(slugRes.status).toBe(404)

      const idRes = await api.api.departments[":id"].$get({
        param: { id: crypto.randomUUID() },
      })
      expect(idRes.status).toBe(404)
    })

    it("rejects non-uuid for id route and non-slug for slug route (400)", async () => {
      const slugRes = await api.api.departments.slug[":slug"].$get({
        param: { slug: "not a slug!" },
      })
      expect(slugRes.status).toBe(400)
      expect(errorBody.parse(await slugRes.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "param" },
      })

      const idRes = await api.api.departments[":id"].$get({
        param: { id: "not-a-uuid" },
      })
      expect(idRes.status).toBe(400)
      expect(errorBody.parse(await idRes.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "param" },
      })
    })
  })

  describe("update", () => {
    it("renames a department and re-derives its slug", async () => {
      const created = await createDepartment("Programming", "prog")

      const res = await api.api.departments[":id"].$patch({
        param: { id: created.id },
        json: { name: "Software Engineering" },
      })

      expect(res.status).toBe(200)
      expect(departmentResponseSchema.parse(await res.json())).toMatchObject({
        name: "Software Engineering",
        slug: "software-engineering",
      })
    })

    it("rejects a non-uuid id (400)", async () => {
      const res = await api.api.departments[":id"].$patch({
        param: { id: "not-a-uuid" },
        json: { name: "Anything" },
      })

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "param" },
      })
    })
  })

  describe("archive", () => {
    it("archives a department and hides it from the active list", async () => {
      const created = await createDepartment("Temporary Dept", "TEMP")

      const res = await archive(created.id, "Merged into Core Engineering")

      expect(res.status).toBe(200)
      expect(archiveDepartmentResponseSchema.parse(await res.json())).toEqual({
        success: true,
      })
      const list = departmentListResponseSchema.parse(
        await (await api.api.departments.$get({ query: {} })).json()
      )
      expect(list.some((d) => d.id === created.id)).toBe(false)
    })

    it("rejects an empty remark (400)", async () => {
      const created = await createDepartment("Another Temp", "TEMP2")

      const res = await archive(created.id, "")

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "json" },
      })
    })
  })

  describe("unarchive", () => {
    it("restores an archived department", async () => {
      const created = await createDepartment("Revivable Dept", "REV")
      await archive(created.id, "Temporarily down")

      const res = await api.api.departments[":id"].unarchive.$post({
        param: { id: created.id },
      })

      expect(res.status).toBe(200)
      expect(unarchiveDepartmentResponseSchema.parse(await res.json())).toEqual(
        { success: true }
      )
      const restored = departmentResponseSchema.parse(
        await (
          await api.api.departments[":id"].$get({
            param: { id: created.id },
          })
        ).json()
      )
      expect(restored.archivedAt).toBeNull()
      expect(restored.remark).toBeNull()
    })
  })

  describe("transfer and members", () => {
    it("moves users into a department and lists them as members", async () => {
      const me = await (await api.api.me.$get()).json()
      const created = await createDepartment("Leadership", "LEAD")

      const transfer = await api.api.departments.transfer.$post({
        json: { targetDepartmentId: created.id, userIds: [me.id] },
      })

      expect(transfer.status).toBe(200)
      expect(
        transferMembersResponseSchema.parse(await transfer.json())
      ).toEqual({ transferredCount: 1 })
      const members = await api.api.departments[":id"].members.$get({
        param: { id: created.id },
      })
      expect(members.status).toBe(200)
      expect(
        departmentMembersResponseSchema
          .parse(await members.json())
          .map((m) => m.id)
      ).toEqual([me.id])
    })

    it("returns designations for department by id", async () => {
      const dept = await createDepartment("Designations Test", "DST")
      const desigRes = await api.api.designations.$post({
        json: {
          name: "Designations Test Role",
          departmentId: dept.id,
        },
      })
      expect(desigRes.status).toBe(201)

      const byId = await api.api.departments[":id"].designations.$get({
        param: { id: dept.id },
      })
      expect(byId.status).toBe(200)
      const listById = designationSummaryResponseSchema
        .array()
        .parse(await byId.json())
      expect(listById.some((d) => d.name === "Designations Test Role")).toBe(
        true
      )
    })
  })

  describe("delete", () => {
    it("deletes an empty department (200)", async () => {
      const created = await createDepartment("Archival Dept", "ARCH1")

      const res = await api.api.departments[":id"].$delete({
        param: { id: created.id },
      })

      expect(res.status).toBe(200)
      expect(departmentResponseSchema.parse(await res.json()).id).toBe(
        created.id
      )

      const getRes = await api.api.departments[":id"].$get({
        param: { id: created.id },
      })
      expect(getRes.status).toBe(404)
    })

    it("returns 404 for an unknown department", async () => {
      const res = await api.api.departments[":id"].$delete({
        param: { id: "00000000-0000-4000-8000-0000000000ff" },
      })

      expect(res.status).toBe(404)
    })

    it("rejects a non-uuid id (400)", async () => {
      const res = await api.api.departments[":id"].$delete({
        param: { id: "not-a-uuid" },
      })

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "param" },
      })
    })
  })

  describe("request body", () => {
    it("rejects malformed JSON (400)", async () => {
      const res = await api.api.departments.$post(
        { json: { name: "Finance", code: "FIN" } },
        { init: { body: "{ not json" } }
      )

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json()).code).toBe("INVALID_INPUT")
    })

    it("rejects a body not sent as JSON (400)", async () => {
      const res = await api.api.departments.$post(
        { json: { name: "Finance", code: "FIN" } },
        {
          init: {
            headers: { cookie },
            body: JSON.stringify({ name: "Finance", code: "FIN" }),
          },
        }
      )

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "json" },
      })
    })
  })
})

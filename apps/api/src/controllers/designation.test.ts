import {
  archiveDesignationResponseSchema,
  designationListResponseSchema,
  designationResponseSchema,
  transferMembersResponseSchema,
  unarchiveDesignationResponseSchema,
} from "@krew/contracts-designation"
import { user } from "@krew/db/schema"
import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase, type TestDatabase } from "@krew/db/testing"
import { noReleaseProvider } from "@krew/feature-app-release/server"
import { createAuth } from "@krew/feature-auth/server"
import { createLogger } from "@krew/infra/o11y"
import { eq } from "drizzle-orm"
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
  if (!code) throw new Error("designation.test: no OTP was sent")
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

const createDesignation = async (name: string, description?: string) => {
  const res = await api.api.designations.$post({ json: { name, description } })
  expect(res.status).toBe(201)
  return designationResponseSchema.parse(await res.json())
}

describe("Designation API", () => {
  describe("authentication", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const list = await anonymous.api.designations.$get({ query: {} })
      expect(list.status).toBe(401)

      const create = await anonymous.api.designations.$post({
        json: { name: "Architect" },
      })
      expect(create.status).toBe(401)
    })
  })

  describe("create", () => {
    it("creates a designation with sanitized name", async () => {
      const res = await api.api.designations.$post({
        json: {
          name: "  Cloud   Architect ",
          description: "Manages multi-cloud infrastructure",
        },
      })

      expect(res.status).toBe(201)
      const parsed = designationResponseSchema.parse(await res.json())
      expect(parsed.name).toBe("Cloud Architect")
      expect(parsed.description).toBe("Manages multi-cloud infrastructure")
    })

    it("rejects duplicate designation name with 409", async () => {
      await createDesignation("Product Analyst")

      const res = await api.api.designations.$post({
        json: { name: "product analyst" },
      })

      expect(res.status).toBe(409)
      const err = errorBody.parse(await res.json())
      expect(err.code).toBe("DESIGNATION_NAME_EXISTS")
    })
  })

  describe("list", () => {
    it("lists designations with headcount", async () => {
      const res = await api.api.designations.$get({ query: {} })
      expect(res.status).toBe(200)
      const list = designationListResponseSchema.parse(await res.json())
      expect(list.length).toBeGreaterThanOrEqual(7) // 7 seeded
    })

    it("filters designations by search", async () => {
      await createDesignation("UniqueSpecialRole")
      const res = await api.api.designations.$get({
        query: { search: "SpecialRole" },
      })
      expect(res.status).toBe(200)
      const list = designationListResponseSchema.parse(await res.json())
      expect(list.some((d) => d.name === "UniqueSpecialRole")).toBe(true)
    })
  })

  describe("get", () => {
    it("returns designation by id", async () => {
      const created = await createDesignation("Data Scientist")
      const res = await api.api.designations[":id"].$get({
        param: { id: created.id },
      })
      expect(res.status).toBe(200)
      expect(designationResponseSchema.parse(await res.json())).toEqual(created)
    })

    it("returns 404 for unknown id", async () => {
      const res = await api.api.designations[":id"].$get({
        param: { id: "00000000-0000-4000-a000-000000000000" },
      })
      expect(res.status).toBe(404)
    })
  })

  describe("update", () => {
    it("renames and updates description", async () => {
      const created = await createDesignation("Junior ML Engineer")
      const res = await api.api.designations[":id"].$patch({
        param: { id: created.id },
        json: {
          name: "ML Engineer",
          description: "Machine learning model training",
        },
      })
      expect(res.status).toBe(200)
      const updated = designationResponseSchema.parse(await res.json())
      expect(updated.name).toBe("ML Engineer")
      expect(updated.description).toBe("Machine learning model training")
    })

    it("rejects rename collision with 409", async () => {
      await createDesignation("DevRel Lead")
      const other = await createDesignation("DevRel Junior")
      const res = await api.api.designations[":id"].$patch({
        param: { id: other.id },
        json: { name: "devrel lead" },
      })
      expect(res.status).toBe(409)
    })
  })

  describe("archive and transfer", () => {
    it("archives an unused designation with 0 members", async () => {
      const created = await createDesignation("Obsolete Role")
      const res = await api.api.designations[":id"].archive.$post({
        param: { id: created.id },
        json: { remark: "No longer needed" },
      })
      expect(res.status).toBe(200)
      const body = archiveDesignationResponseSchema.parse(await res.json())
      expect(body.success).toBe(true)
      expect(body.reassignedCount).toBe(0)
    })

    it("refuses archive with 400 when members hold designation and no reassignTo", async () => {
      const me = await (await api.api.me.$get()).json()
      const created = await createDesignation("Active Role Hold")

      await testDb.db
        .update(user)
        .set({ designationId: created.id })
        .where(eq(user.id, me.id))

      const res = await api.api.designations[":id"].archive.$post({
        param: { id: created.id },
        json: {},
      })

      expect(res.status).toBe(400)
      const err = errorBody.parse(await res.json())
      expect(err.code).toBe("CANNOT_ARCHIVE_WITH_ACTIVE_MEMBERS")
    })

    it("refuses archive when reassignTo is self", async () => {
      const created = await createDesignation("Self Reassign Role")
      const res = await api.api.designations[":id"].archive.$post({
        param: { id: created.id },
        json: { reassignTo: created.id },
      })
      expect(res.status).toBe(400)
      const err = errorBody.parse(await res.json())
      expect(err.code).toBe("CANNOT_REASSIGN_TO_SELF")
    })

    it("archives and moves active members when reassignTo is provided", async () => {
      const me = await (await api.api.me.$get()).json()
      const source = await createDesignation("Legacy Engineer")
      const target = await createDesignation("Modern Engineer")

      await testDb.db
        .update(user)
        .set({ designationId: source.id })
        .where(eq(user.id, me.id))

      const res = await api.api.designations[":id"].archive.$post({
        param: { id: source.id },
        json: {
          reassignTo: target.id,
          remark: "Upgraded all legacy engineers",
        },
      })

      expect(res.status).toBe(200)
      const body = archiveDesignationResponseSchema.parse(await res.json())
      expect(body.success).toBe(true)
      expect(body.reassignedCount).toBe(1)

      const [u] = await testDb.db.select().from(user).where(eq(user.id, me.id))
      expect(u?.designationId).toBe(target.id)
    })

    it("standalone transfers members via /transfer", async () => {
      const me = await (await api.api.me.$get()).json()
      const target = await createDesignation("Principal Architect")
      const res = await api.api.designations.transfer.$post({
        json: {
          userIds: [me.id],
          targetDesignationId: target.id,
        },
      })
      expect(res.status).toBe(200)
      const body = transferMembersResponseSchema.parse(await res.json())
      expect(body.transferredCount).toBe(1)
    })

    it("unarchives an archived designation", async () => {
      const created = await createDesignation("Temporary Contract Role")
      await api.api.designations[":id"].archive.$post({
        param: { id: created.id },
        json: {},
      })

      const restore = await api.api.designations[":id"].unarchive.$post({
        param: { id: created.id },
      })
      expect(restore.status).toBe(200)
      expect(
        unarchiveDesignationResponseSchema.parse(await restore.json())
      ).toEqual({
        success: true,
      })
    })
  })

  describe("delete", () => {
    it("deletes an empty designation (200)", async () => {
      const created = await createDesignation("Disposable Role")

      const res = await api.api.designations[":id"].$delete({
        param: { id: created.id },
      })

      expect(res.status).toBe(200)
      expect(designationResponseSchema.parse(await res.json()).id).toBe(
        created.id
      )

      const getRes = await api.api.designations[":id"].$get({
        param: { id: created.id },
      })
      expect(getRes.status).toBe(404)
    })

    it("returns 404 for an unknown designation", async () => {
      const res = await api.api.designations[":id"].$delete({
        param: { id: "00000000-0000-4000-8000-0000000000ff" },
      })

      expect(res.status).toBe(404)
    })

    it("rejects a non-uuid id (400)", async () => {
      const res = await api.api.designations[":id"].$delete({
        param: { id: "not-a-uuid" },
      })

      expect(res.status).toBe(400)
      expect(errorBody.parse(await res.json())).toMatchObject({
        code: "INVALID_INPUT",
        details: { target: "param" },
      })
    })
  })
})

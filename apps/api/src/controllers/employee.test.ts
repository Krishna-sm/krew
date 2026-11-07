import { departmentResponseSchema } from "@krew/contracts-department"
import { designationResponseSchema } from "@krew/contracts-designation"
import {
  employeeListResponseSchema,
  employeeResponseSchema,
} from "@krew/contracts-employee"
import { ROLE_IDS } from "@krew/db/schema"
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
let auth: ReturnType<typeof createAuth>
let anonymous: ReturnType<typeof createClient>
let api: ReturnType<typeof createClient>
let cookie: string
const codes: string[] = []

let validDepartmentId: string
let archivedDepartmentId: string
let validDesignationId: string
let archivedDesignationId: string

beforeAll(async () => {
  testDb = await createTestDatabase()
  await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
  auth = createAuth(testDb.db, {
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
  if (!code) throw new Error("employee.test: no OTP was sent")
  const { headers } = await auth.api.verifyPhoneNumber({
    body: { phoneNumber, code },
    returnHeaders: true,
  })
  cookie = headers.getSetCookie().join("; ")

  anonymous = createClient(app)
  api = createClient(app, cookie)

  // Seed active and archived departments
  const deptRes = await api.api.departments.$post({
    json: { name: "Engineering", code: "ENG" },
  })
  expect(deptRes.status).toBe(201)
  validDepartmentId = departmentResponseSchema.parse(await deptRes.json()).id

  const archDeptRes = await api.api.departments.$post({
    json: { name: "Archived Dept", code: "ARC" },
  })
  expect(archDeptRes.status).toBe(201)
  archivedDepartmentId = departmentResponseSchema.parse(
    await archDeptRes.json()
  ).id
  const archiveRes = await api.api.departments[":id"].archive.$post({
    param: { id: archivedDepartmentId },
    json: { remark: "Testing archive" },
  })
  expect(archiveRes.status).toBe(200)

  // Seed active and archived designations
  const desigRes = await api.api.designations.$post({
    json: { name: "Software Engineer" },
  })
  expect(desigRes.status).toBe(201)
  validDesignationId = designationResponseSchema.parse(await desigRes.json()).id

  const archDesigRes = await api.api.designations.$post({
    json: { name: "Archived Designation" },
  })
  expect(archDesigRes.status).toBe(201)
  archivedDesignationId = designationResponseSchema.parse(
    await archDesigRes.json()
  ).id
  const archDesigPost = await api.api.designations[":id"].archive.$post({
    param: { id: archivedDesignationId },
    json: { remark: "Testing archive" },
  })
  expect(archDesigPost.status).toBe(200)
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

describe("POST /api/employees", () => {
  it("rejects an unauthenticated request with 401", async () => {
    const res = await anonymous.api.employees.$post({
      json: {
        name: "Test User",
        phoneNumber: "+919876543000",
        email: "test.user@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })
    expect(res.status).toBe(401)
  })

  it("creates an employee (201) and allows the new employee to log in with phone OTP", async () => {
    const newPhone = "+919876543111"
    const newEmail = "new.employee@krew.test"

    const res = await api.api.employees.$post({
      json: {
        name: "New Employee",
        phoneNumber: newPhone,
        email: newEmail,
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
        image: "https://example.com/avatar.jpg",
      },
    })

    expect(res.status).toBe(201)
    const body = employeeResponseSchema.parse(await res.json())
    expect(body.name).toBe("New Employee")
    expect(body.email).toBe(newEmail)
    expect(body.phoneNumber).toBe(newPhone)
    expect(body.departmentId).toBe(validDepartmentId)
    expect(body.designationId).toBe(validDesignationId)
    expect(body.roleId).toBe(ROLE_IDS.employee)
    expect(body.image).toBe("https://example.com/avatar.jpg")

    // The created employee can immediately log in with phone OTP
    await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: newPhone } })
    const loginCode = codes.at(-1)
    expect(loginCode).toBeDefined()
    const { headers } = await auth.api.verifyPhoneNumber({
      body: { phoneNumber: newPhone, code: loginCode! },
      returnHeaders: true,
    })
    const employeeCookie = headers.getSetCookie().join("; ")
    expect(employeeCookie).toBeTruthy()

    // Query /api/me as the new employee
    const meClient = testClient(
      createApp({
        corsOrigins: [ORIGIN],
        serviceVersion: "0.0.0-test",
        auth,
        services: createServices({
          db: testDb.db,
          releaseProvider: noReleaseProvider,
        }),
        logger: createLogger("krew-api-test", "fatal"),
      }),
      undefined,
      undefined,
      { headers: { cookie: employeeCookie } }
    )
    const meRes = await meClient.api.me.$get()
    expect(meRes.status).toBe(200)
    const meBody = (await meRes.json()) as { id: string; email: string }
    expect(meBody.id).toBe(body.id)
    expect(meBody.email).toBe(newEmail)
  })

  it("returns 400 ROLE_NOT_ASSIGNABLE when assigning super_admin role", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "Super Imposter",
        phoneNumber: "+919876543112",
        email: "super.imposter@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.superAdmin,
      },
    })

    expect(res.status).toBe(400)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("ROLE_NOT_ASSIGNABLE")
  })

  it("returns 404 ROLE_NOT_FOUND when assigning an unknown role", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "Unknown Role User",
        phoneNumber: "+919876543113",
        email: "unknown.role@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: "00000000-0000-4000-8000-999999999999",
      },
    })

    expect(res.status).toBe(404)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("ROLE_NOT_FOUND")
  })

  it("returns 404 DEPARTMENT_NOT_FOUND when department does not exist", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "No Dept User",
        phoneNumber: "+919876543114",
        email: "no.dept@krew.test",
        departmentId: "00000000-0000-4000-8000-999999999999",
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })

    expect(res.status).toBe(404)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("DEPARTMENT_NOT_FOUND")
  })

  it("returns 404 DEPARTMENT_NOT_FOUND when department is archived", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "Archived Dept User",
        phoneNumber: "+919876543115",
        email: "arch.dept@krew.test",
        departmentId: archivedDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })

    expect(res.status).toBe(404)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("DEPARTMENT_NOT_FOUND")
  })

  it("returns 404 DESIGNATION_NOT_FOUND when designation does not exist", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "No Desig User",
        phoneNumber: "+919876543116",
        email: "no.desig@krew.test",
        departmentId: validDepartmentId,
        designationId: "00000000-0000-4000-8000-999999999999",
        roleId: ROLE_IDS.employee,
      },
    })

    expect(res.status).toBe(404)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("DESIGNATION_NOT_FOUND")
  })

  it("returns 404 DESIGNATION_NOT_FOUND when designation is archived", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "Archived Desig User",
        phoneNumber: "+919876543117",
        email: "arch.desig@krew.test",
        departmentId: validDepartmentId,
        designationId: archivedDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })

    expect(res.status).toBe(404)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("DESIGNATION_NOT_FOUND")
  })

  it("returns 409 EMPLOYEE_PHONE_TAKEN when phone already exists", async () => {
    const existingPhone = "+919876543118"
    const firstRes = await api.api.employees.$post({
      json: {
        name: "Original Employee",
        phoneNumber: existingPhone,
        email: "original.employee@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })
    expect(firstRes.status).toBe(201)

    const duplicateRes = await api.api.employees.$post({
      json: {
        name: "Duplicate Phone Employee",
        phoneNumber: existingPhone,
        email: "different.email@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })

    expect(duplicateRes.status).toBe(409)
    const body = errorBody.parse(await duplicateRes.json())
    expect(body.code).toBe("EMPLOYEE_PHONE_TAKEN")
  })

  it("returns 409 EMPLOYEE_EMAIL_TAKEN when email already exists", async () => {
    const existingEmail = "duplicate.email@krew.test"
    const firstRes = await api.api.employees.$post({
      json: {
        name: "First Employee",
        phoneNumber: "+919876543119",
        email: existingEmail,
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })
    expect(firstRes.status).toBe(201)

    const duplicateRes = await api.api.employees.$post({
      json: {
        name: "Second Employee",
        phoneNumber: "+919876543120",
        email: existingEmail.toUpperCase(),
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })

    expect(duplicateRes.status).toBe(409)
    const body = errorBody.parse(await duplicateRes.json())
    expect(body.code).toBe("EMPLOYEE_EMAIL_TAKEN")
  })

  it("rejects invalid input schema (non-E.164 phone, invalid email, unknown keys) with 400", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "Valid Name",
        phoneNumber: "9876543210", // not E.164
        email: "bad-email",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
        extraProperty: "not-allowed",
      } as unknown as Parameters<typeof api.api.employees.$post>[0]["json"],
    })

    expect(res.status).toBe(400)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("INVALID_INPUT")
  })

  it("GET /api/employees/:id returns 200 with employee record", async () => {
    const createRes = await api.api.employees.$post({
      json: {
        name: "Test Get",
        phoneNumber: "+919876543999",
        email: "test.get@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })
    expect(createRes.status).toBe(201)
    const created = (await createRes.json()) as { id: string }

    const getRes = await api.api.employees[":id"].$get({
      param: { id: created.id },
    })
    expect(getRes.status).toBe(200)
    const fetched = (await getRes.json()) as { id: string; name: string }
    expect(fetched.id).toBe(created.id)
    expect(fetched.name).toBe("Test Get")
  })

  it("GET /api/employees/:id returns 404 for non-existent employee", async () => {
    const getRes = await api.api.employees[":id"].$get({
      param: { id: "00000000-0000-4000-8000-000000000999" },
    })
    expect(getRes.status).toBe(404)
    const body = errorBody.parse(await getRes.json())
    expect(body.code).toBe("EMPLOYEE_NOT_FOUND")
  })

  it("PATCH /api/employees/:id updates employee fields", async () => {
    const createRes = await api.api.employees.$post({
      json: {
        name: "Test Patch",
        phoneNumber: "+919876543888",
        email: "test.patch@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
      },
    })
    expect(createRes.status).toBe(201)
    const created = (await createRes.json()) as { id: string }

    const patchRes = await api.api.employees[":id"].$patch({
      param: { id: created.id },
      json: {
        name: "Test Patch Updated",
      },
    })
    expect(patchRes.status).toBe(200)
    const updated = (await patchRes.json()) as { name: string }
    expect(updated.name).toBe("Test Patch Updated")
  })

  it("GET /api/employees lists employees with pagination and filters", async () => {
    const listRes = await api.api.employees.$get({
      query: {
        page: "1",
        pageSize: "10",
        status: "active",
      },
    })
    expect(listRes.status).toBe(200)
    const parsed = employeeListResponseSchema.parse(await listRes.json())
    expect(parsed.totalCount).toBeGreaterThanOrEqual(1)
    expect(parsed.items.length).toBeGreaterThanOrEqual(1)
    expect(parsed.page).toBe(1)
    expect(parsed.pageSize).toBe(10)

    const first = parsed.items[0]
    expect(first).toBeDefined()
    expect(typeof first?.name).toBe("string")
    expect(typeof first?.role).toBe("string")
  })

  it("GET /api/employees filters by search query", async () => {
    const listRes = await api.api.employees.$get({
      query: {
        search: "Test Patch",
      },
    })
    expect(listRes.status).toBe(200)
    const parsed = employeeListResponseSchema.parse(await listRes.json())
    expect(parsed.items.some((e) => e.name.includes("Test Patch"))).toBe(true)
  })
})

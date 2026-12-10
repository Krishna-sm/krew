import { departmentResponseSchema } from "@krew/contracts-department"
import { designationResponseSchema } from "@krew/contracts-designation"
import {
  archiveEmployeeResponseSchema,
  employeeListResponseSchema,
  employeeResponseSchema,
  unarchiveEmployeeResponseSchema,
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
let otherDepartmentId: string
let archivedDepartmentId: string
let validDesignationId: string
let otherDesignationId: string
let archivedDesignationId: string
let superAdminId: string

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

  const meRes = await api.api.me.$get()
  expect(meRes.status).toBe(200)
  superAdminId = ((await meRes.json()) as { id: string }).id

  // Seed active and archived departments
  const deptRes = await api.api.departments.$post({
    json: { name: "Engineering", code: "ENG" },
  })
  expect(deptRes.status).toBe(201)
  validDepartmentId = departmentResponseSchema.parse(await deptRes.json()).id

  const otherDeptRes = await api.api.departments.$post({
    json: { name: "Product", code: "PROD" },
  })
  expect(otherDeptRes.status).toBe(201)
  otherDepartmentId = departmentResponseSchema.parse(
    await otherDeptRes.json()
  ).id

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
    json: { name: "Software Engineer", departmentId: validDepartmentId },
  })
  expect(desigRes.status).toBe(201)
  validDesignationId = designationResponseSchema.parse(await desigRes.json()).id

  const otherDesigRes = await api.api.designations.$post({
    json: { name: "Product Manager", departmentId: otherDepartmentId },
  })
  expect(otherDesigRes.status).toBe(201)
  otherDesignationId = designationResponseSchema.parse(
    await otherDesigRes.json()
  ).id

  const archDesigRes = await api.api.designations.$post({
    json: { name: "Archived Designation", departmentId: validDepartmentId },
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
        managerId: null,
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
        managerId: null,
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
    expect(body.managerId).toBeNull()
    expect(body.directReportCount).toBe(0)
    expect(body.isActiveManager).toBe(false)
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
        managerId: null,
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
        managerId: null,
      },
    })

    expect(res.status).toBe(404)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("ROLE_NOT_FOUND")
  })

  it("returns 400 DESIGNATION_NOT_IN_DEPARTMENT when designation does not belong to department", async () => {
    const res = await api.api.employees.$post({
      json: {
        name: "Mismatched User",
        phoneNumber: "+919876543118",
        email: "mismatched@krew.test",
        departmentId: validDepartmentId,
        designationId: otherDesignationId,
        roleId: ROLE_IDS.employee,
        managerId: null,
      },
    })

    expect(res.status).toBe(400)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("DESIGNATION_NOT_IN_DEPARTMENT")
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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
        managerId: null,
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

  it("returns 400 DESIGNATION_NOT_IN_DEPARTMENT when updating to a mismatched department", async () => {
    const createRes = await api.api.employees.$post({
      json: {
        name: "Dept Switcher",
        phoneNumber: "+919876543666",
        email: "dept.switcher@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
        managerId: null,
      },
    })
    expect(createRes.status).toBe(201)
    const id = (await createRes.json()).id

    const res = await api.api.employees[":id"].$patch({
      param: { id },
      json: { departmentId: otherDepartmentId },
    })

    expect(res.status).toBe(400)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("DESIGNATION_NOT_IN_DEPARTMENT")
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

  it("POST /api/employees/:id/archive rejects anonymous request (401)", async () => {
    const res = await anonymous.api.employees[":id"].archive.$post({
      param: { id: "00000000-0000-4000-8000-000000000001" },
      json: {},
    })
    expect(res.status).toBe(401)
  })

  it("POST /api/employees/:id/unarchive rejects anonymous request (401)", async () => {
    const res = await anonymous.api.employees[":id"].unarchive.$post({
      param: { id: "00000000-0000-4000-8000-000000000001" },
    })
    expect(res.status).toBe(401)
  })

  it("POST /api/employees/:id/archive returns 404 for non-existent employee", async () => {
    const res = await api.api.employees[":id"].archive.$post({
      param: { id: "00000000-0000-4000-8000-000000000999" },
      json: {},
    })
    expect(res.status).toBe(404)
    const body = errorBody.parse(await res.json())
    expect(body.code).toBe("EMPLOYEE_NOT_FOUND")
  })

  it("POST /api/employees/:id/archive and /unarchive successfully toggles employee status", async () => {
    const createRes = await api.api.employees.$post({
      json: {
        name: "Archive Target",
        phoneNumber: "+919876543777",
        email: "archive.flow@krew.test",
        departmentId: validDepartmentId,
        designationId: validDesignationId,
        roleId: ROLE_IDS.employee,
        managerId: null,
      },
    })
    expect(createRes.status).toBe(201)
    const created = (await createRes.json()) as { id: string }

    // Archive
    const archiveRes = await api.api.employees[":id"].archive.$post({
      param: { id: created.id },
      json: { remark: "Left company" },
    })
    expect(archiveRes.status).toBe(200)
    expect(
      archiveEmployeeResponseSchema.parse(await archiveRes.json())
    ).toEqual({
      success: true,
    })

    // Verify employee detail shows archivedAt and remark
    const getArchivedRes = await api.api.employees[":id"].$get({
      param: { id: created.id },
    })
    expect(getArchivedRes.status).toBe(200)
    const archivedEmp = (await getArchivedRes.json()) as {
      archivedAt: string | null
      remark: string | null
    }
    expect(archivedEmp.archivedAt).not.toBeNull()
    expect(archivedEmp.remark).toBe("Left company")

    // Archiving again returns 409
    const secondArchiveRes = await api.api.employees[":id"].archive.$post({
      param: { id: created.id },
      json: {},
    })
    expect(secondArchiveRes.status).toBe(409)
    const conflictBody = errorBody.parse(await secondArchiveRes.json())
    expect(conflictBody.code).toBe("EMPLOYEE_ALREADY_ARCHIVED")

    // Unarchive
    const unarchiveRes = await api.api.employees[":id"].unarchive.$post({
      param: { id: created.id },
    })
    expect(unarchiveRes.status).toBe(200)
    expect(
      unarchiveEmployeeResponseSchema.parse(await unarchiveRes.json())
    ).toEqual({
      success: true,
    })

    // Verify employee is active again
    const getRestoredRes = await api.api.employees[":id"].$get({
      param: { id: created.id },
    })
    expect(getRestoredRes.status).toBe(200)
    const restoredEmp = (await getRestoredRes.json()) as {
      archivedAt: string | null
      remark: string | null
    }
    expect(restoredEmp.archivedAt).toBeNull()
    expect(restoredEmp.remark).toBeNull()

    // Unarchiving again returns 400
    const secondUnarchiveRes = await api.api.employees[":id"].unarchive.$post({
      param: { id: created.id },
    })
    expect(secondUnarchiveRes.status).toBe(400)
    const unarchiveError = errorBody.parse(await secondUnarchiveRes.json())
    expect(unarchiveError.code).toBe("EMPLOYEE_NOT_ARCHIVED")
  })

  describe("delete", () => {
    it("deletes an employee and returns the deleted document (200)", async () => {
      const createRes = await api.api.employees.$post({
        json: {
          name: "Delete Me",
          phoneNumber: "+919876543919",
          email: "delete.me@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: null,
        },
      })
      expect(createRes.status).toBe(201)
      const created = (await createRes.json()) as { id: string }

      const delRes = await api.api.employees[":id"].$delete({
        param: { id: created.id },
      })
      expect(delRes.status).toBe(200)
      expect(employeeResponseSchema.parse(await delRes.json()).id).toBe(
        created.id
      )

      const getRes = await api.api.employees[":id"].$get({
        param: { id: created.id },
      })
      expect(getRes.status).toBe(404)
    })

    it("refuses self-deletion with 409 CANNOT_DELETE_SELF", async () => {
      const meRes = await api.api.me.$get()
      const me = (await meRes.json()) as { id: string }

      const delRes = await api.api.employees[":id"].$delete({
        param: { id: me.id },
      })
      expect(delRes.status).toBe(409)
      const err = errorBody.parse(await delRes.json())
      expect(err.code).toBe("CANNOT_DELETE_SELF")
    })

    it("returns 404 for unknown employee", async () => {
      const delRes = await api.api.employees[":id"].$delete({
        param: { id: "00000000-0000-4000-8000-0000000000ff" },
      })
      expect(delRes.status).toBe(404)
    })
  })

  describe("reporting tree (managerId & dynamic isActiveManager)", () => {
    it("rejects missing managerId or direct super_admin user UUID on POST, and accepts null (Super Admin)", async () => {
      const missingRes = await api.api.employees.$post({
        json: {
          name: "Missing Manager",
          phoneNumber: "+919876543501",
          email: "missing.mgr@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
        } as unknown as Parameters<typeof api.api.employees.$post>[0]["json"],
      })
      expect(missingRes.status).toBe(400)

      const directRootRes = await api.api.employees.$post({
        json: {
          name: "Direct Root Manager",
          phoneNumber: "+919876543502",
          email: "direct.root@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: superAdminId,
        },
      })
      expect(directRootRes.status).toBe(400)
      expect(errorBody.parse(await directRootRes.json()).code).toBe(
        "INVALID_MANAGER_REFERENCE"
      )
    })

    it("dynamically flips isActiveManager based on active child count, blocks cycles/self/archived, and reparents to manager (or null)", async () => {
      const nodeARes = await api.api.employees.$post({
        json: {
          name: "Tree Node A",
          phoneNumber: "+919876543510",
          email: "tree.a@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: null,
        },
      })
      expect(nodeARes.status).toBe(201)
      const nodeA = employeeResponseSchema.parse(await nodeARes.json())
      expect(nodeA.managerId).toBeNull()
      expect(nodeA.isActiveManager).toBe(false)
      expect(nodeA.directReportCount).toBe(0)

      const nodeBRes = await api.api.employees.$post({
        json: {
          name: "Tree Node B",
          phoneNumber: "+919876543511",
          email: "tree.b@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: nodeA.id,
        },
      })
      expect(nodeBRes.status).toBe(201)
      const nodeB = employeeResponseSchema.parse(await nodeBRes.json())

      const refreshedA = employeeResponseSchema.parse(
        await (
          await api.api.employees[":id"].$get({ param: { id: nodeA.id } })
        ).json()
      )
      expect(refreshedA.isActiveManager).toBe(true)
      expect(refreshedA.directReportCount).toBe(1)

      const nodeCRes = await api.api.employees.$post({
        json: {
          name: "Tree Node C",
          phoneNumber: "+919876543512",
          email: "tree.c@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: nodeB.id,
        },
      })
      expect(nodeCRes.status).toBe(201)
      const nodeC = employeeResponseSchema.parse(await nodeCRes.json())

      const selfRes = await api.api.employees[":id"].$patch({
        param: { id: nodeA.id },
        json: { managerId: nodeA.id },
      })
      expect(selfRes.status).toBe(400)
      expect(errorBody.parse(await selfRes.json()).code).toBe(
        "SELF_MANAGER_NOT_ALLOWED"
      )

      const cycleRes = await api.api.employees[":id"].$patch({
        param: { id: nodeA.id },
        json: { managerId: nodeC.id },
      })
      expect(cycleRes.status).toBe(400)
      expect(errorBody.parse(await cycleRes.json()).code).toBe(
        "CYCLIC_REPORTING_HIERARCHY"
      )

      // Archiving middle nodeB reparents nodeC to nodeA
      const archBRes = await api.api.employees[":id"].archive.$post({
        param: { id: nodeB.id },
        json: {},
      })
      expect(archBRes.status).toBe(200)

      const refreshedC = employeeResponseSchema.parse(
        await (
          await api.api.employees[":id"].$get({ param: { id: nodeC.id } })
        ).json()
      )
      expect(refreshedC.managerId).toBe(nodeA.id)

      const archivedMgrRes = await api.api.employees[":id"].$patch({
        param: { id: nodeC.id },
        json: { managerId: nodeB.id },
      })
      expect(archivedMgrRes.status).toBe(400)
      expect(errorBody.parse(await archivedMgrRes.json()).code).toBe(
        "ARCHIVED_MANAGER_NOT_ALLOWED"
      )

      // Archiving top-level nodeA (managerId = null) reparents nodeC to null (Super Admin)
      const archARes = await api.api.employees[":id"].archive.$post({
        param: { id: nodeA.id },
        json: {},
      })
      expect(archARes.status).toBe(200)

      const reparentedToSuperAdmin = employeeResponseSchema.parse(
        await (
          await api.api.employees[":id"].$get({ param: { id: nodeC.id } })
        ).json()
      )
      expect(reparentedToSuperAdmin.managerId).toBeNull()
    })

    it("filters manager candidates by department and rejects cross-department managers with MANAGER_NOT_IN_DEPARTMENT", async () => {
      const engRes = await api.api.employees.$post({
        json: {
          name: "Eng Lead",
          phoneNumber: "+919876543520",
          email: "eng.lead@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: null,
        },
      })
      expect(engRes.status).toBe(201)
      const engLead = employeeResponseSchema.parse(await engRes.json())

      const prodRes = await api.api.employees.$post({
        json: {
          name: "Prod Lead",
          phoneNumber: "+919876543521",
          email: "prod.lead@krew.test",
          departmentId: otherDepartmentId,
          designationId: otherDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: null,
        },
      })
      expect(prodRes.status).toBe(201)
      const prodLead = employeeResponseSchema.parse(await prodRes.json())

      // Cross-department manager on POST is rejected
      const crossPostRes = await api.api.employees.$post({
        json: {
          name: "Cross Dept Report",
          phoneNumber: "+919876543522",
          email: "cross.report@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: prodLead.id,
        },
      })
      expect(crossPostRes.status).toBe(400)
      expect(errorBody.parse(await crossPostRes.json()).code).toBe(
        "MANAGER_NOT_IN_DEPARTMENT"
      )

      // Same-department manager succeeds
      const engMemberRes = await api.api.employees.$post({
        json: {
          name: "Eng Member",
          phoneNumber: "+919876543523",
          email: "eng.member@krew.test",
          departmentId: validDepartmentId,
          designationId: validDesignationId,
          roleId: ROLE_IDS.employee,
          managerId: engLead.id,
        },
      })
      expect(engMemberRes.status).toBe(201)
      const engMember = employeeResponseSchema.parse(await engMemberRes.json())

      // Switching department without changing non-null manager is rejected
      const crossPatchRes = await api.api.employees[":id"].$patch({
        param: { id: engMember.id },
        json: {
          departmentId: otherDepartmentId,
          designationId: otherDesignationId,
        },
      })
      expect(crossPatchRes.status).toBe(400)
      expect(errorBody.parse(await crossPatchRes.json()).code).toBe(
        "MANAGER_NOT_IN_DEPARTMENT"
      )

      // Switching department alongside null (Super Admin) succeeds
      const validPatchRes = await api.api.employees[":id"].$patch({
        param: { id: engMember.id },
        json: {
          departmentId: otherDepartmentId,
          designationId: otherDesignationId,
          managerId: null,
        },
      })
      expect(validPatchRes.status).toBe(200)

      // Listing with departmentId returns same-department employees only
      const filteredRes = await api.api.employees.$get({
        query: {
          departmentId: validDepartmentId,
          status: "active",
          pageSize: "100",
        },
      })
      expect(filteredRes.status).toBe(200)
      const list = employeeListResponseSchema.parse(await filteredRes.json())
      const ids = list.items.map((item) => item.id)
      expect(ids).toContain(engLead.id)
      expect(ids).not.toContain(prodLead.id)
      expect(ids).not.toContain(superAdminId)
    })
  })
})

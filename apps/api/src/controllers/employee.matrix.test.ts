import { departmentResponseSchema } from "@krew/contracts-department"
import { designationResponseSchema } from "@krew/contracts-designation"
import { ROLE_IDS } from "@krew/db/schema"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestApp, type TestApp } from "../testing"

let t: TestApp
let departmentId: string
let designationId: string

beforeAll(async () => {
  t = await createTestApp()
  const superAdminCookie = await t.signInSuperAdmin()

  // Create department and designation for matrix employee creations
  const deptRes = await t.request(
    superAdminCookie,
    "POST",
    "/api/departments",
    {
      name: "Matrix Dept",
      code: "MAT",
    }
  )
  departmentId = departmentResponseSchema.parse(await deptRes.json()).id

  const desigRes = await t.request(
    superAdminCookie,
    "POST",
    "/api/designations",
    {
      name: "Matrix Designation",
      departmentId,
    }
  )
  designationId = designationResponseSchema.parse(await desigRes.json()).id
}, 30_000)

afterAll(async () => {
  await t.drop()
})

const attemptCreateEmployee = async (cookie: string, tag: string) => {
  return t.request(cookie, "POST", "/api/employees", {
    name: `Matrix Employee ${tag}`,
    phoneNumber: `+91987654${tag}`,
    email: `matrix.${tag}@krew.test`,
    departmentId,
    designationId,
    roleId: ROLE_IDS.employee,
    managerId: t.superAdmin.id,
  })
}

describe("POST /api/employees permission matrix", () => {
  it("allows super_admin (201)", async () => {
    const cookie = await t.signInSuperAdmin()
    const res = await attemptCreateEmployee(cookie, "8801")
    expect(res.status).toBe(201)
  })

  it("allows admin (201)", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.admin, "+919876548802")
    const res = await attemptCreateEmployee(cookie, "8803")
    expect(res.status).toBe(201)
  })

  it("denies manager with 403 Missing permission: employees.create", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.manager, "+919876548804")
    const res = await attemptCreateEmployee(cookie, "8805")
    expect(res.status).toBe(403)
    const body = (await res.json()) as { message: string }
    expect(body.message).toBe("Missing permission: employees.create")
  })

  it("denies employee with 403 Missing permission: employees.create", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.employee, "+919876548806")
    const res = await attemptCreateEmployee(cookie, "8807")
    expect(res.status).toBe(403)
    const body = (await res.json()) as { message: string }
    expect(body.message).toBe("Missing permission: employees.create")
  })
})

describe("GET & PATCH /api/employees/:id permission matrix", () => {
  let employeeId: string

  beforeAll(async () => {
    const cookie = await t.signInSuperAdmin()
    const res = await attemptCreateEmployee(cookie, "8899")
    employeeId = ((await res.json()) as { id: string }).id
  })

  it("allows super_admin (200)", async () => {
    const cookie = await t.signInSuperAdmin()
    const getRes = await t.request(
      cookie,
      "GET",
      `/api/employees/${employeeId}`
    )
    expect(getRes.status).toBe(200)

    const patchRes = await t.request(
      cookie,
      "PATCH",
      `/api/employees/${employeeId}`,
      { name: "Super Admin Update" }
    )
    expect(patchRes.status).toBe(200)
  })

  it("allows admin (200)", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.admin, "+919876548812")
    const getRes = await t.request(
      cookie,
      "GET",
      `/api/employees/${employeeId}`
    )
    expect(getRes.status).toBe(200)

    const patchRes = await t.request(
      cookie,
      "PATCH",
      `/api/employees/${employeeId}`,
      { name: "Admin Update" }
    )
    expect(patchRes.status).toBe(200)
  })

  it("denies manager with 403", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.manager, "+919876548814")
    const getRes = await t.request(
      cookie,
      "GET",
      `/api/employees/${employeeId}`
    )
    expect(getRes.status).toBe(403)

    const patchRes = await t.request(
      cookie,
      "PATCH",
      `/api/employees/${employeeId}`,
      { name: "Manager Update" }
    )
    expect(patchRes.status).toBe(403)
  })

  it("denies employee with 403", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.employee, "+919876548816")
    const getRes = await t.request(
      cookie,
      "GET",
      `/api/employees/${employeeId}`
    )
    expect(getRes.status).toBe(403)

    const patchRes = await t.request(
      cookie,
      "PATCH",
      `/api/employees/${employeeId}`,
      { name: "Employee Update" }
    )
    expect(patchRes.status).toBe(403)
  })
})

describe("GET /api/employees permission matrix", () => {
  it("allows super_admin (200)", async () => {
    const cookie = await t.signInSuperAdmin()
    const res = await t.request(cookie, "GET", "/api/employees")
    expect(res.status).toBe(200)
  })

  it("allows admin (200)", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.admin, "+919876548820")
    const res = await t.request(cookie, "GET", "/api/employees")
    expect(res.status).toBe(200)
  })

  it("denies manager with 403", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.manager, "+919876548821")
    const res = await t.request(cookie, "GET", "/api/employees")
    expect(res.status).toBe(403)
  })

  it("denies employee with 403", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.employee, "+919876548822")
    const res = await t.request(cookie, "GET", "/api/employees")
    expect(res.status).toBe(403)
  })
})

describe("POST /api/employees/:id/archive permission matrix", () => {
  it("allows super_admin (200)", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8840")
    const employee = (await createRes.json()) as { id: string }

    const res = await t.request(
      superAdminCookie,
      "POST",
      `/api/employees/${employee.id}/archive`,
      {}
    )
    expect(res.status).toBe(200)
  })

  it("allows admin (200)", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8841")
    const employee = (await createRes.json()) as { id: string }

    const { cookie: adminCookie } = await t.userWithRole(
      ROLE_IDS.admin,
      "+919876548851"
    )
    const res = await t.request(
      adminCookie,
      "POST",
      `/api/employees/${employee.id}/archive`,
      {}
    )
    expect(res.status).toBe(200)
  })

  it("denies manager with 403", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8842")
    const employee = (await createRes.json()) as { id: string }

    const { cookie: managerCookie } = await t.userWithRole(
      ROLE_IDS.manager,
      "+919876548852"
    )
    const res = await t.request(
      managerCookie,
      "POST",
      `/api/employees/${employee.id}/archive`,
      {}
    )
    expect(res.status).toBe(403)
  })

  it("denies employee with 403", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8843")
    const employee = (await createRes.json()) as { id: string }

    const { cookie: employeeCookie } = await t.userWithRole(
      ROLE_IDS.employee,
      "+919876548853"
    )
    const res = await t.request(
      employeeCookie,
      "POST",
      `/api/employees/${employee.id}/archive`,
      {}
    )
    expect(res.status).toBe(403)
  })
})

describe("DELETE /api/employees/:id permission matrix", () => {
  it("allows super_admin (200)", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8860")
    const employee = (await createRes.json()) as { id: string }

    const res = await t.request(
      superAdminCookie,
      "DELETE",
      `/api/employees/${employee.id}`
    )
    expect(res.status).toBe(200)
  })

  it("allows admin (200)", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8861")
    const employee = (await createRes.json()) as { id: string }

    const { cookie: adminCookie } = await t.userWithRole(
      ROLE_IDS.admin,
      "+919876548871"
    )
    const res = await t.request(
      adminCookie,
      "DELETE",
      `/api/employees/${employee.id}`
    )
    expect(res.status).toBe(200)
  })

  it("denies manager with 403", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8862")
    const employee = (await createRes.json()) as { id: string }

    const { cookie: managerCookie } = await t.userWithRole(
      ROLE_IDS.manager,
      "+919876548872"
    )
    const res = await t.request(
      managerCookie,
      "DELETE",
      `/api/employees/${employee.id}`
    )
    expect(res.status).toBe(403)
  })

  it("denies employee with 403", async () => {
    const superAdminCookie = await t.signInSuperAdmin()
    const createRes = await attemptCreateEmployee(superAdminCookie, "8863")
    const employee = (await createRes.json()) as { id: string }

    const { cookie: employeeCookie } = await t.userWithRole(
      ROLE_IDS.employee,
      "+919876548873"
    )
    const res = await t.request(
      employeeCookie,
      "DELETE",
      `/api/employees/${employee.id}`
    )
    expect(res.status).toBe(403)
  })
})

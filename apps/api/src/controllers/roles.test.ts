import {
  GRANT_ALL,
  deleteRoleResponseSchema,
  meResponseSchema,
  roleListResponseSchema,
  rolePoliciesSchema,
  roleSchema,
} from "@krew/contracts-access-control"
import { ROLE_IDS } from "@krew/db/schema"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestApp, type TestApp } from "../testing"

let t: TestApp
let superAdmin: string
let admin: string
let manager: string

beforeAll(async () => {
  t = await createTestApp()
  superAdmin = await t.signInSuperAdmin()
  admin = (await t.userWithRole(ROLE_IDS.admin, "+919811111102")).cookie
  manager = (await t.userWithRole(ROLE_IDS.manager, "+919811111103")).cookie
  await t.addUser(ROLE_IDS.employee, "+919811111104")
  await t.addUser(ROLE_IDS.employee, "+919811111105")
}, 30_000)

afterAll(async () => {
  await t.drop()
})

const policiesOf = (roleId: string) => `/api/roles/${roleId}/policies`

describe("GET /api/roles", () => {
  it("lists every role with its member count and lock", async () => {
    const res = await t.request(admin, "GET", "/api/roles")

    expect(res.status).toBe(200)
    expect(roleListResponseSchema.parse(await res.json())).toEqual([
      {
        id: ROLE_IDS.superAdmin,
        name: "super_admin",
        locked: true,
        memberCount: 1,
      },
      { id: ROLE_IDS.admin, name: "admin", locked: false, memberCount: 1 },
      { id: ROLE_IDS.manager, name: "manager", locked: false, memberCount: 1 },
      {
        id: ROLE_IDS.employee,
        name: "employee",
        locked: false,
        memberCount: 2,
      },
    ])
  })

  it("is forbidden without roles.view", async () => {
    const res = await t.request(manager, "GET", "/api/roles")

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      code: "FORBIDDEN",
      message: "Missing permission: roles.view",
    })
  })
})

describe("GET /api/roles/:id/policies", () => {
  it("returns a role's rules", async () => {
    const res = await t.request(admin, "GET", policiesOf(ROLE_IDS.manager))

    expect(res.status).toBe(200)
    expect(rolePoliciesSchema.parse(await res.json())).toEqual({
      rules: {
        departments: { view: ["all"] },
        designations: { view: ["all"] },
        holidays: { view: ["all"] },
      },
    })
  })

  it("returns every action as all for the locked role", async () => {
    const res = await t.request(admin, "GET", policiesOf(ROLE_IDS.superAdmin))

    expect(rolePoliciesSchema.parse(await res.json())).toEqual({
      rules: GRANT_ALL,
    })
  })

  it("returns 404 for an unknown role and 400 for an id that is not a uuid", async () => {
    const unknown = await t.request(
      admin,
      "GET",
      policiesOf("00000000-0000-4000-8000-0000000000ff")
    )
    expect(unknown.status).toBe(404)
    expect(await unknown.json()).toMatchObject({ code: "ROLE_NOT_FOUND" })

    const malformed = await t.request(admin, "GET", policiesOf("manager"))
    expect(malformed.status).toBe(400)
    expect(await malformed.json()).toMatchObject({ code: "INVALID_INPUT" })
  })
})

describe("PUT /api/roles/:id/policies", () => {
  it("is forbidden without roles.edit", async () => {
    const res = await t.request(admin, "PUT", policiesOf(ROLE_IDS.manager), {
      rules: {},
    })

    expect(res.status).toBe(403)
    expect(await res.json()).toMatchObject({
      message: "Missing permission: roles.edit",
    })
  })

  it("refuses to edit the locked role", async () => {
    const res = await t.request(
      superAdmin,
      "PUT",
      policiesOf(ROLE_IDS.superAdmin),
      { rules: {} }
    )

    expect(res.status).toBe(403)
    expect(await res.json()).toMatchObject({ code: "ROLE_LOCKED" })
  })

  it.each([["an unknown resource", { payroll: { view: ["all"] } }]])(
    "rejects %s with INVALID_INPUT",
    async (_, rules) => {
      const res = await t.request(
        superAdmin,
        "PUT",
        policiesOf(ROLE_IDS.manager),
        { rules }
      )

      expect(res.status).toBe(400)
      expect(await res.json()).toMatchObject({ code: "INVALID_INPUT" })
    }
  )

  it("changes the very next request's answer", async () => {
    const createAsManager = (code: string) =>
      t.request(manager, "POST", "/api/departments", {
        name: `Manager ${code}`,
        code,
      })
    expect((await createAsManager("MGA")).status).toBe(403)

    const granted = {
      departments: { view: ["all"], create: ["all"] },
    }
    const put = await t.request(
      superAdmin,
      "PUT",
      policiesOf(ROLE_IDS.manager),
      { rules: granted }
    )
    expect(put.status).toBe(200)
    expect(rolePoliciesSchema.parse(await put.json())).toEqual({
      rules: granted,
    })

    expect((await createAsManager("MGB")).status).toBe(201)
    const me = meResponseSchema.parse(
      await (await t.request(manager, "GET", "/api/me")).json()
    )
    expect(me.rules).toEqual(granted)

    await t.request(superAdmin, "PUT", policiesOf(ROLE_IDS.manager), {
      rules: { departments: { view: ["all"] } },
    })
    expect((await createAsManager("MGC")).status).toBe(403)
  })
})

describe("POST /api/roles", () => {
  it("is forbidden without roles.edit", async () => {
    const res = await t.request(admin, "POST", "/api/roles", {
      name: "Security Lead",
    })

    expect(res.status).toBe(403)
    expect(await res.json()).toMatchObject({
      message: "Missing permission: roles.edit",
    })
  })

  it("rejects invalid input", async () => {
    const res = await t.request(superAdmin, "POST", "/api/roles", {
      name: " ",
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "INVALID_INPUT" })
  })

  it("creates a new custom role and rejects duplicate names case-insensitively", async () => {
    const res = await t.request(superAdmin, "POST", "/api/roles", {
      name: "Finance Auditor",
    })

    expect(res.status).toBe(201)
    const body = roleSchema.parse(await res.json())
    expect(body.name).toBe("Finance Auditor")
    expect(body.locked).toBe(false)

    const duplicate = await t.request(superAdmin, "POST", "/api/roles", {
      name: "finance auditor",
    })
    expect(duplicate.status).toBe(409)
    expect(await duplicate.json()).toMatchObject({ code: "ROLE_NAME_EXISTS" })
  })
})

describe("PATCH /api/roles/:id", () => {
  it("is forbidden without roles.edit", async () => {
    const res = await t.request(
      admin,
      "PATCH",
      `/api/roles/${ROLE_IDS.manager}`,
      {
        name: "Lead",
      }
    )

    expect(res.status).toBe(403)
  })

  it("refuses to rename the locked role", async () => {
    const res = await t.request(
      superAdmin,
      "PATCH",
      `/api/roles/${ROLE_IDS.superAdmin}`,
      { name: "Root" }
    )

    expect(res.status).toBe(403)
    expect(await res.json()).toMatchObject({ code: "ROLE_LOCKED" })
  })

  it("renames an unlocked role and prevents colliding with existing names", async () => {
    const createRes = await t.request(superAdmin, "POST", "/api/roles", {
      name: "Intern",
    })
    const created = roleSchema.parse(await createRes.json())

    const updateRes = await t.request(
      superAdmin,
      "PATCH",
      `/api/roles/${created.id}`,
      { name: "Apprentice" }
    )
    expect(updateRes.status).toBe(200)
    expect(roleSchema.parse(await updateRes.json()).name).toBe("Apprentice")

    const collisionRes = await t.request(
      superAdmin,
      "PATCH",
      `/api/roles/${created.id}`,
      { name: "admin" }
    )
    expect(collisionRes.status).toBe(409)
    expect(await collisionRes.json()).toMatchObject({
      code: "ROLE_NAME_EXISTS",
    })
  })

  it("returns 404 for unknown role", async () => {
    const res = await t.request(
      superAdmin,
      "PATCH",
      "/api/roles/00000000-0000-4000-8000-0000000000ff",
      { name: "Unknown" }
    )

    expect(res.status).toBe(404)
    expect(await res.json()).toMatchObject({ code: "ROLE_NOT_FOUND" })
  })
})

describe("DELETE /api/roles/:id", () => {
  it("is forbidden without roles.delete", async () => {
    const res = await t.request(
      admin,
      "DELETE",
      `/api/roles/${ROLE_IDS.manager}`
    )

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      code: "FORBIDDEN",
      message: "Missing permission: roles.delete",
    })
  })

  it("refuses to delete the locked role", async () => {
    const res = await t.request(
      superAdmin,
      "DELETE",
      `/api/roles/${ROLE_IDS.superAdmin}`
    )

    expect(res.status).toBe(403)
    expect(await res.json()).toMatchObject({ code: "ROLE_LOCKED" })
  })

  it("refuses to delete a role with members", async () => {
    const res = await t.request(
      superAdmin,
      "DELETE",
      `/api/roles/${ROLE_IDS.employee}`
    )

    expect(res.status).toBe(409)
    expect(await res.json()).toMatchObject({ code: "ROLE_HAS_MEMBERS" })
  })

  it("deletes an empty custom role", async () => {
    const createRes = await t.request(superAdmin, "POST", "/api/roles", {
      name: "Temporary Role",
    })
    const created = roleSchema.parse(await createRes.json())

    const deleteRes = await t.request(
      superAdmin,
      "DELETE",
      `/api/roles/${created.id}`
    )
    expect(deleteRes.status).toBe(200)
    expect(deleteRoleResponseSchema.parse(await deleteRes.json())).toEqual({
      success: true,
      roleId: created.id,
    })

    const fetchRes = await t.request(superAdmin, "GET", policiesOf(created.id))
    expect(fetchRes.status).toBe(404)
  })
})

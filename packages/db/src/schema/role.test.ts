import { asc, eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestDatabase, type TestDatabase } from "../testing"
import { role, ROLE_IDS, rolePolicy } from "./role"

let testDb: TestDatabase

beforeAll(async () => {
  testDb = await createTestDatabase()
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

const rulesOf = (roleId: string) =>
  testDb.db
    .select({
      resource: rolePolicy.resource,
      action: rolePolicy.action,
      scopes: rolePolicy.scopes,
    })
    .from(rolePolicy)
    .where(eq(rolePolicy.roleId, roleId))
    .orderBy(asc(rolePolicy.resource), asc(rolePolicy.action))

describe("seeded roles", () => {
  it("creates the four roles at their fixed ids, with super_admin the only locked one", async () => {
    const rows = await testDb.db
      .select({ id: role.id, name: role.name, locked: role.locked })
      .from(role)
      .orderBy(asc(role.id))

    expect(rows).toEqual([
      { id: ROLE_IDS.superAdmin, name: "super_admin", locked: true },
      { id: ROLE_IDS.admin, name: "admin", locked: false },
      { id: ROLE_IDS.manager, name: "manager", locked: false },
      { id: ROLE_IDS.employee, name: "employee", locked: false },
    ])
  })

  it("gives super_admin no rules of its own", async () => {
    expect(await rulesOf(ROLE_IDS.superAdmin)).toEqual([])
  })

  it("grants admin every departments action, every designations action, holidays actions, roles.view and employees actions", async () => {
    expect(await rulesOf(ROLE_IDS.admin)).toEqual([
      { resource: "departments", action: "archive", scopes: ["all"] },
      { resource: "departments", action: "create", scopes: ["all"] },
      { resource: "departments", action: "delete", scopes: ["all"] },
      { resource: "departments", action: "edit", scopes: ["all"] },
      { resource: "departments", action: "transfer_members", scopes: ["all"] },
      { resource: "departments", action: "view", scopes: ["all"] },
      { resource: "designations", action: "archive", scopes: ["all"] },
      { resource: "designations", action: "create", scopes: ["all"] },
      { resource: "designations", action: "delete", scopes: ["all"] },
      { resource: "designations", action: "edit", scopes: ["all"] },
      { resource: "designations", action: "view", scopes: ["all"] },
      { resource: "employees", action: "archive", scopes: ["all"] },
      { resource: "employees", action: "create", scopes: ["all"] },
      { resource: "employees", action: "delete", scopes: ["all"] },
      { resource: "employees", action: "edit", scopes: ["all"] },
      { resource: "employees", action: "view", scopes: ["all"] },
      { resource: "holidays", action: "create", scopes: ["all"] },
      { resource: "holidays", action: "delete", scopes: ["all"] },
      { resource: "holidays", action: "edit", scopes: ["all"] },
      { resource: "holidays", action: "view", scopes: ["all"] },
      { resource: "roles", action: "view", scopes: ["all"] },
    ])
  })

  it("grants manager and employee departments.view, designations.view, and holidays.view", async () => {
    const viewOnly = [
      { resource: "departments", action: "view", scopes: ["all"] },
      { resource: "designations", action: "view", scopes: ["all"] },
      { resource: "holidays", action: "view", scopes: ["all"] },
    ]
    expect(await rulesOf(ROLE_IDS.manager)).toEqual(viewOnly)
    expect(await rulesOf(ROLE_IDS.employee)).toEqual(viewOnly)
  })
})

describe("role table", () => {
  it("allows only one locked role", async () => {
    await expect(
      testDb.db.insert(role).values({ name: "owner", locked: true })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "role_single_locked",
      }),
    })
  })

  it("allows one rule per role, resource and action", async () => {
    await expect(
      testDb.db.insert(rolePolicy).values({
        roleId: ROLE_IDS.manager,
        resource: "departments",
        action: "view",
        scopes: ["all"],
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "role_policy_role_resource_action_unique",
      }),
    })
  })

  it("deletes a role's rules with the role", async () => {
    const [created] = await testDb.db
      .insert(role)
      .values({ name: "auditor" })
      .returning({ id: role.id })
    const roleId = created?.id ?? ""
    await testDb.db.insert(rolePolicy).values({
      roleId,
      resource: "departments",
      action: "view",
      scopes: ["all"],
    })

    await testDb.db.delete(role).where(eq(role.id, roleId))

    expect(await rulesOf(roleId)).toEqual([])
  })
})

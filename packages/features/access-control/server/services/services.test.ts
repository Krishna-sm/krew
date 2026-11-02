import { GRANT_ALL, type StoredRule } from "@krew/contracts-access-control"
import {
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
} from "@krew/infra/errors"
import { describe, expect, it } from "vitest"
import type {
  IAccessControlRepository,
  RoleRecord,
} from "../repositories/access-control-repository"
import { PolicyService } from "./policy-service"
import { RoleService } from "./role-service"

const lockedRole: RoleRecord = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "super_admin",
  locked: true,
}

const managerRole: RoleRecord = {
  id: "00000000-0000-4000-8000-000000000003",
  name: "manager",
  locked: false,
}

const fakeRepository = (
  users: Record<string, RoleRecord>,
  initialRules: Record<string, StoredRule[]> = {}
): IAccessControlRepository => {
  const rules = new Map(Object.entries(initialRules))
  const roles = [lockedRole, managerRole]
  return {
    findActor: async (userId) => {
      const role = users[userId]
      return role ? { role, rules: rules.get(role.id) ?? [] } : null
    },
    listRoles: async () => roles.map((role) => ({ ...role, memberCount: 0 })),
    findRole: async (roleId) =>
      roles.find((role) => role.id === roleId) ?? null,
    findRules: async (roleId) => rules.get(roleId) ?? [],
    replaceRules: async (roleId, next) => void rules.set(roleId, next),
  }
}

describe("PolicyService.loadActor", () => {
  it("loads the locked role without rules", async () => {
    const service = new PolicyService(fakeRepository({ owner: lockedRole }))

    expect(await service.loadActor("owner")).toEqual({
      userId: "owner",
      role: { id: lockedRole.id, name: "super_admin" },
      locked: true,
    })
  })

  it("loads a role's rules and drops rows outside the vocabulary", async () => {
    const service = new PolicyService(
      fakeRepository(
        { asha: managerRole },
        {
          [managerRole.id]: [
            { resource: "departments", action: "view", scopes: ["all"] },
            { resource: "payroll", action: "view", scopes: ["all"] },
            { resource: "roles", action: "edit", scopes: [] },
          ],
        }
      )
    )

    expect(await service.loadActor("asha")).toEqual({
      userId: "asha",
      role: { id: managerRole.id, name: "manager" },
      locked: false,
      rules: { departments: { view: ["all"] } },
    })
  })

  it("rejects a session whose user is gone or archived", async () => {
    const service = new PolicyService(fakeRepository({}))

    await expect(service.loadActor("ghost")).rejects.toBeInstanceOf(
      AuthenticationError
    )
  })
})

describe("RoleService", () => {
  it("reads a role's rules", async () => {
    const service = new RoleService(
      fakeRepository(
        {},
        {
          [managerRole.id]: [
            { resource: "departments", action: "view", scopes: ["all"] },
          ],
        }
      )
    )

    expect(await service.getRules(managerRole.id)).toEqual({
      departments: { view: ["all"] },
    })
  })

  it("replaces the whole rule set and returns what is stored", async () => {
    const service = new RoleService(
      fakeRepository(
        {},
        {
          [managerRole.id]: [
            { resource: "departments", action: "view", scopes: ["all"] },
          ],
        }
      )
    )

    const next = {
      departments: { create: ["all" as const] },
      roles: { view: ["all" as const] },
    }

    expect(await service.replaceRules(managerRole.id, next)).toEqual(next)
    expect(await service.getRules(managerRole.id)).toEqual(next)
  })

  it("reads the locked role as every action granted, the same answer /me gives", async () => {
    const service = new RoleService(fakeRepository({}))

    expect(await service.getRules(lockedRole.id)).toEqual(GRANT_ALL)
  })

  it("refuses to edit the locked role", async () => {
    const service = new RoleService(fakeRepository({}))

    const error = await service
      .replaceRules(lockedRole.id, {})
      .catch((e: unknown) => e)
    expect(error).toBeInstanceOf(AuthorizationError)
    expect(error).toMatchObject({ code: "ROLE_LOCKED" })
  })

  it("throws ROLE_NOT_FOUND for an unknown role", async () => {
    const service = new RoleService(fakeRepository({}))
    const unknown = "00000000-0000-4000-8000-0000000000ff"

    await expect(service.getRules(unknown)).rejects.toBeInstanceOf(
      NotFoundError
    )
    await expect(service.replaceRules(unknown, {})).rejects.toMatchObject({
      code: "ROLE_NOT_FOUND",
    })
  })
})

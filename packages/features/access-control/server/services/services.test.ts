import { GRANT_ALL, type StoredRule } from "@krew/contracts-access-control"
import {
  AuthenticationError,
  AuthorizationError,
  ConflictError,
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
  initialRules: Record<string, StoredRule[]> = {},
  initialRoles: RoleRecord[] = [lockedRole, managerRole],
  initialMemberCounts: Record<string, number> = {}
): IAccessControlRepository => {
  const rules = new Map(Object.entries(initialRules))
  let roles = [...initialRoles]
  const memberCounts = new Map(Object.entries(initialMemberCounts))
  return {
    findActor: async (userId) => {
      const role = users[userId]
      return role ? { role, rules: rules.get(role.id) ?? [] } : null
    },
    listRoles: async () =>
      roles.map((role) => ({
        ...role,
        memberCount: memberCounts.get(role.id) ?? 0,
      })),
    findRole: async (roleId) =>
      roles.find((role) => role.id === roleId) ?? null,
    findRoleByName: async (name) =>
      roles.find((role) => role.name.toLowerCase() === name.toLowerCase()) ??
      null,
    countMembers: async (roleId) => memberCounts.get(roleId) ?? 0,
    createRole: async (data) => {
      const created: RoleRecord = {
        id: `role-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: data.name,
        locked: false,
      }
      roles.push(created)
      return created
    },
    editRole: async (roleId, data) => {
      const found = roles.find((r) => r.id === roleId)
      if (!found) throw new Error("Role not found")
      found.name = data.name
      return found
    },
    deleteRole: async (roleId) => {
      roles = roles.filter((r) => r.id !== roleId)
      rules.delete(roleId)
    },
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

  describe("createRole", () => {
    it("creates a new custom role with trimmed name", async () => {
      const service = new RoleService(fakeRepository({}))
      const created = await service.createRole({ name: "  Finance Auditor  " })

      expect(created.name).toBe("Finance Auditor")
      expect(created.locked).toBe(false)
      expect(created.id).toBeDefined()
    })

    it("throws ROLE_NAME_EXISTS when duplicate name is provided case-insensitively", async () => {
      const service = new RoleService(fakeRepository({}))

      const err = await service
        .createRole({ name: "MANAGER" })
        .catch((e: unknown) => e)
      expect(err).toBeInstanceOf(ConflictError)
      expect(err).toMatchObject({ code: "ROLE_NAME_EXISTS" })
    })
  })

  describe("editRole", () => {
    it("renames an unlocked role with trimmed name", async () => {
      const service = new RoleService(fakeRepository({}))
      const updated = await service.editRole(managerRole.id, {
        name: "  Team Lead  ",
      })

      expect(updated.name).toBe("Team Lead")
      expect(updated.id).toBe(managerRole.id)
    })

    it("returns unchanged when name is identical", async () => {
      const service = new RoleService(fakeRepository({}))
      const updated = await service.editRole(managerRole.id, {
        name: "manager",
      })

      expect(updated.name).toBe("manager")
    })

    it("refuses to rename the locked role", async () => {
      const service = new RoleService(fakeRepository({}))

      const err = await service
        .editRole(lockedRole.id, { name: "Omnipotent" })
        .catch((e: unknown) => e)
      expect(err).toBeInstanceOf(AuthorizationError)
      expect(err).toMatchObject({ code: "ROLE_LOCKED" })
    })

    it("throws ROLE_NAME_EXISTS when name collides with another role", async () => {
      const service = new RoleService(fakeRepository({}))

      const err = await service
        .editRole(managerRole.id, { name: "SUPER_ADMIN" })
        .catch((e: unknown) => e)
      expect(err).toBeInstanceOf(ConflictError)
      expect(err).toMatchObject({ code: "ROLE_NAME_EXISTS" })
    })

    it("throws ROLE_NOT_FOUND for non-existent role", async () => {
      const service = new RoleService(fakeRepository({}))

      await expect(
        service.editRole("00000000-0000-4000-8000-0000000000ff", {
          name: "Ghost",
        })
      ).rejects.toMatchObject({ code: "ROLE_NOT_FOUND" })
    })
  })

  describe("deleteRole", () => {
    it("deletes an unlocked role with 0 members", async () => {
      const service = new RoleService(
        fakeRepository({}, {}, [lockedRole, managerRole], {
          [managerRole.id]: 0,
        })
      )

      await expect(service.deleteRole(managerRole.id)).resolves.toBeUndefined()
    })

    it("refuses to delete the locked role", async () => {
      const service = new RoleService(fakeRepository({}))

      const err = await service
        .deleteRole(lockedRole.id)
        .catch((e: unknown) => e)
      expect(err).toBeInstanceOf(AuthorizationError)
      expect(err).toMatchObject({ code: "ROLE_LOCKED" })
    })

    it("refuses to delete a role with assigned members", async () => {
      const service = new RoleService(
        fakeRepository({}, {}, [lockedRole, managerRole], {
          [managerRole.id]: 3,
        })
      )

      const err = await service
        .deleteRole(managerRole.id)
        .catch((e: unknown) => e)
      expect(err).toBeInstanceOf(ConflictError)
      expect(err).toMatchObject({ code: "ROLE_HAS_MEMBERS" })
    })

    it("throws ROLE_NOT_FOUND for non-existent role", async () => {
      const service = new RoleService(fakeRepository({}))

      await expect(
        service.deleteRole("00000000-0000-4000-8000-0000000000ff")
      ).rejects.toMatchObject({ code: "ROLE_NOT_FOUND" })
    })
  })
})

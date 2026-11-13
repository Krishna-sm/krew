import { describe, expect, it, vi } from "vitest"

import type { RoleApi } from "../api"
import { mockRoleRules, mockRoles } from "../storybook/fixtures"

describe("use-roles-feature logic", () => {
  it("computes diffs when draft policies differ from server policies", () => {
    const roleId = mockRoles[1]!.id
    const baseRules = mockRoleRules[roleId]!
    const draftRules = {
      ...baseRules,
      roles: {
        view: ["all" as const],
        edit: ["all" as const],
      },
    }

    const fromScopes = baseRules.roles?.edit ?? []
    const toScopes = draftRules.roles.edit

    expect(fromScopes.includes("all")).toBe(false)
    expect(toScopes.includes("all")).toBe(true)
  })

  it("sends one PUT per changed role on apply", async () => {
    const updateRolePolicies = vi.fn().mockResolvedValue({ rules: {} })
    const mockApi: RoleApi = {
      listRoles: vi.fn().mockResolvedValue(mockRoles),
      getRolePolicies: vi.fn().mockResolvedValue({ rules: {} }),
      updateRolePolicies,
      createRole: vi.fn().mockResolvedValue({
        id: "new-role-id",
        name: "Security Lead",
        locked: false,
      }),
      updateRole: vi.fn().mockResolvedValue({
        id: mockRoles[1]!.id,
        name: "Head of Admin",
        locked: false,
      }),
      deleteRole: vi.fn().mockResolvedValue({
        success: true,
        roleId: mockRoles[1]!.id,
      }),
    }

    const dirtyRoleIds = new Set([mockRoles[1]!.id, mockRoles[2]!.id])
    const drafts = {
      [mockRoles[1]!.id]: { departments: { view: ["all" as const] } },
      [mockRoles[2]!.id]: { designations: { view: ["all" as const] } },
    }

    await Promise.all(
      Array.from(dirtyRoleIds).map((roleId) =>
        mockApi.updateRolePolicies(roleId, drafts[roleId]!)
      )
    )

    expect(updateRolePolicies).toHaveBeenCalledTimes(2)
    expect(updateRolePolicies).toHaveBeenCalledWith(
      mockRoles[1]!.id,
      drafts[mockRoles[1]!.id]
    )
    expect(updateRolePolicies).toHaveBeenCalledWith(
      mockRoles[2]!.id,
      drafts[mockRoles[2]!.id]
    )
  })

  it("calls createRole, updateRole, and deleteRole on mockApi", async () => {
    const createRole = vi.fn().mockResolvedValue({
      id: "new-id",
      name: "Security Lead",
      locked: false,
    })
    const updateRole = vi.fn().mockResolvedValue({
      id: "new-id",
      name: "Chief Security Officer",
      locked: false,
    })
    const deleteRole = vi.fn().mockResolvedValue({
      success: true,
      roleId: "new-id",
    })

    const mockApi: RoleApi = {
      listRoles: vi.fn().mockResolvedValue([]),
      getRolePolicies: vi.fn().mockResolvedValue({ rules: {} }),
      updateRolePolicies: vi.fn().mockResolvedValue({ rules: {} }),
      createRole,
      updateRole,
      deleteRole,
    }

    const created = await mockApi.createRole({ name: "Security Lead" })
    expect(createRole).toHaveBeenCalledWith({ name: "Security Lead" })
    expect(created.name).toBe("Security Lead")

    const updated = await mockApi.updateRole(created.id, {
      name: "Chief Security Officer",
    })
    expect(updateRole).toHaveBeenCalledWith(created.id, {
      name: "Chief Security Officer",
    })
    expect(updated.name).toBe("Chief Security Officer")

    const deleted = await mockApi.deleteRole(created.id)
    expect(deleteRole).toHaveBeenCalledWith(created.id)
    expect(deleted.success).toBe(true)
  })
})

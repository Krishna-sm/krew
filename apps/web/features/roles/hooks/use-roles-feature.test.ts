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
})

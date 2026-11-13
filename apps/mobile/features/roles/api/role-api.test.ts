import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api-client"

import { createRoleApi } from "./role-api"

describe("Role API client (Mobile)", () => {
  it("lists roles successfully", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: "role-1",
          name: "Super Admin",
          locked: true,
          headcount: 1,
        },
        {
          id: "role-2",
          name: "HR Specialist",
          locked: false,
          headcount: 3,
        },
      ],
    })

    const mockClient = {
      api: {
        roles: {
          $get: mockGet,
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const result = await api.listRoles()

    expect(mockGet).toHaveBeenCalled()
    expect(result).toHaveLength(2)
    expect(result[0]?.name).toBe("Super Admin")
    expect(result[0]?.locked).toBe(true)
  })

  it("creates a custom role via POST", async () => {
    const mockPost = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "role-3",
        name: "Security Guard",
        locked: false,
      }),
    })

    const mockClient = {
      api: {
        roles: {
          $post: mockPost,
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const result = await api.createRole({ name: "Security Guard" })

    expect(mockPost).toHaveBeenCalledWith({
      json: { name: "Security Guard" },
    })
    expect(result.id).toBe("role-3")
    expect(result.name).toBe("Security Guard")
  })

  it("updates role name via PATCH", async () => {
    const mockPatch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "role-2",
        name: "Lead HR Specialist",
        locked: false,
      }),
    })

    const mockClient = {
      api: {
        roles: {
          ":id": {
            $patch: mockPatch,
          },
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const result = await api.updateRole("role-2", {
      name: "Lead HR Specialist",
    })

    expect(mockPatch).toHaveBeenCalledWith({
      param: { id: "role-2" },
      json: { name: "Lead HR Specialist" },
    })
    expect(result.name).toBe("Lead HR Specialist")
  })

  it("deletes a custom role via DELETE", async () => {
    const mockDelete = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        roleId: "role-3",
      }),
    })

    const mockClient = {
      api: {
        roles: {
          ":id": {
            $delete: mockDelete,
          },
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const result = await api.deleteRole("role-3")

    expect(mockDelete).toHaveBeenCalledWith({
      param: { id: "role-3" },
    })
    expect(result.success).toBe(true)
    expect(result.roleId).toBe("role-3")
  })

  it("fetches role policies via GET", async () => {
    const mockGetPolicies = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        rules: {
          departments: { view: ["all"], create: ["all"] },
        },
      }),
    })

    const mockClient = {
      api: {
        roles: {
          ":id": {
            policies: {
              $get: mockGetPolicies,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const result = await api.getRolePolicies("role-1")

    expect(mockGetPolicies).toHaveBeenCalledWith({
      param: { id: "role-1" },
    })
    expect(result.rules.departments?.view).toEqual(["all"])
  })

  it("updates role policies via PUT", async () => {
    const mockPutPolicies = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        rules: {
          departments: { view: ["all"] },
        },
      }),
    })

    const mockClient = {
      api: {
        roles: {
          ":id": {
            policies: {
              $put: mockPutPolicies,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const result = await api.updateRolePolicies("role-2", {
      departments: { view: ["all"] },
    })

    expect(mockPutPolicies).toHaveBeenCalledWith({
      param: { id: "role-2" },
      json: {
        rules: {
          departments: { view: ["all"] },
        },
      },
    })
    expect(result.rules.departments?.view).toEqual(["all"])
  })
})

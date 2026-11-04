import type { ApiClient } from "@/lib/api-client"
import { describe, expect, it, vi } from "vitest"
import { createRoleApi } from "./role-api"

describe("Role API client", () => {
  it("lists roles from GET /api/roles", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: "11111111-1111-4111-8111-111111111111",
          name: "super_admin",
          locked: true,
          memberCount: 1,
        },
        {
          id: "22222222-2222-4222-8222-222222222222",
          name: "admin",
          locked: false,
          memberCount: 3,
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

    expect(mockGet).toHaveBeenCalledTimes(1)
    expect(result).toHaveLength(2)
    expect(result[0]?.locked).toBe(true)
    expect(result[0]?.memberCount).toBe(1)
    expect(result[1]?.memberCount).toBe(3)
  })

  it("fetches role policies from GET /api/roles/:id/policies", async () => {
    const mockGet = vi.fn().mockResolvedValue({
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
              $get: mockGet,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const result = await api.getRolePolicies(
      "22222222-2222-4222-8222-222222222222"
    )

    expect(mockGet).toHaveBeenCalledWith({
      param: { id: "22222222-2222-4222-8222-222222222222" },
    })
    expect(result.rules.departments?.view).toEqual(["all"])
  })

  it("updates role policies with PUT /api/roles/:id/policies", async () => {
    const mockPut = vi.fn().mockResolvedValue({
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
              $put: mockPut,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const updated = await api.updateRolePolicies(
      "22222222-2222-4222-8222-222222222222",
      { departments: { view: ["all"], create: ["all"] } }
    )

    expect(mockPut).toHaveBeenCalledWith({
      param: { id: "22222222-2222-4222-8222-222222222222" },
      json: { rules: { departments: { view: ["all"], create: ["all"] } } },
    })
    expect(updated.rules.departments?.create).toEqual(["all"])
  })
})

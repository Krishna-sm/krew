import { QueryClient } from "@tanstack/react-query"
import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api-client"

import { createRoleApi } from "./role-api"
import { rolePoliciesQuery, rolesQuery } from "./role-queries"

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

  it("creates a role via POST /api/roles", async () => {
    const mockPost = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "33333333-3333-4333-8333-333333333333",
        name: "Security Lead",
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
    const result = await api.createRole({ name: "Security Lead" })

    expect(mockPost).toHaveBeenCalledWith({
      json: { name: "Security Lead" },
    })
    expect(result.name).toBe("Security Lead")
    expect(result.locked).toBe(false)
  })

  it("updates a role via PATCH /api/roles/:id", async () => {
    const mockPatch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "33333333-3333-4333-8333-333333333333",
        name: "Head of Security",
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
    const result = await api.updateRole(
      "33333333-3333-4333-8333-333333333333",
      { name: "Head of Security" }
    )

    expect(mockPatch).toHaveBeenCalledWith({
      param: { id: "33333333-3333-4333-8333-333333333333" },
      json: { name: "Head of Security" },
    })
    expect(result.name).toBe("Head of Security")
  })

  it("deletes a role via DELETE /api/roles/:id", async () => {
    const mockDelete = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        roleId: "33333333-3333-4333-8333-333333333333",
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
    const result = await api.deleteRole("33333333-3333-4333-8333-333333333333")

    expect(mockDelete).toHaveBeenCalledWith({
      param: { id: "33333333-3333-4333-8333-333333333333" },
    })
    expect(result).toEqual({
      success: true,
      roleId: "33333333-3333-4333-8333-333333333333",
    })
  })

  it("forwards AbortSignal to Hono RPC and role queryOptions", async () => {
    const controller = new AbortController()
    const mockList = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })
    const mockPolicies = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ rules: {} }),
    })

    const mockClient = {
      api: {
        roles: {
          $get: mockList,
          ":id": {
            policies: {
              $get: mockPolicies,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createRoleApi(mockClient)
    const qc = new QueryClient()

    const listOpts = rolesQuery(api)
    if (typeof listOpts.queryFn !== "function") {
      throw new Error("Expected rolesQuery.queryFn to be a function")
    }
    await listOpts.queryFn({
      queryKey: listOpts.queryKey,
      signal: controller.signal,
      meta: undefined,
      client: qc,
    })
    expect(mockList).toHaveBeenCalledWith(undefined, {
      init: { signal: controller.signal },
    })

    const policyOpts = rolePoliciesQuery("role-1", api)
    if (typeof policyOpts.queryFn !== "function") {
      throw new Error("Expected rolePoliciesQuery.queryFn to be a function")
    }
    await policyOpts.queryFn({
      queryKey: policyOpts.queryKey,
      signal: controller.signal,
      meta: undefined,
      client: qc,
    })
    expect(mockPolicies).toHaveBeenCalledWith(
      { param: { id: "role-1" } },
      { init: { signal: controller.signal } }
    )
  })
})

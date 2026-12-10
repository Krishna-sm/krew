import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api-client"

import { createDesignationApi } from "./designation-api"

describe("Designation API client", () => {
  it("lists designations with optional query parameters", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: "desig-1",
          name: "Software Engineer",
          description: "Develops software",
          headcount: 5,
        },
      ],
    })

    const mockClient = {
      api: {
        designations: {
          $get: mockGet,
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    const result = await api.listDesignations({
      search: "engineer",
      includeArchived: false,
    })

    expect(mockGet).toHaveBeenCalledWith({
      query: { search: "engineer", includeArchived: "false" },
    })
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe("Software Engineer")
  })

  it("fetches single designation by id", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "desig-1",
        name: "Lead",
        description: null,
      }),
    })

    const mockClient = {
      api: {
        designations: {
          ":id": {
            $get: mockGet,
          },
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    const result = await api.getDesignation("desig-1")

    expect(mockGet).toHaveBeenCalledWith({
      param: { id: "desig-1" },
    })
    expect(result.id).toBe("desig-1")
  })

  it("creates a new designation via POST", async () => {
    const mockPost = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "new-desig",
        name: "Architect",
        description: "System design",
      }),
    })

    const mockClient = {
      api: {
        designations: {
          $post: mockPost,
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    const result = await api.addDesignation({
      name: "Architect",
      description: "System design",
    })

    expect(mockPost).toHaveBeenCalledWith({
      json: { name: "Architect", description: "System design" },
    })
    expect(result.name).toBe("Architect")
  })

  it("archives a designation with optional remark and reassignTo", async () => {
    const mockArchive = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, reassignedCount: 3 }),
    })

    const mockClient = {
      api: {
        designations: {
          ":id": {
            archive: {
              $post: mockArchive,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    const result = await api.archiveDesignation("desig-1", {
      reassignTo: "desig-2",
      remark: "Role consolidation",
    })

    expect(mockArchive).toHaveBeenCalledWith({
      param: { id: "desig-1" },
      json: { reassignTo: "desig-2", remark: "Role consolidation" },
    })
    expect(result.success).toBe(true)
    expect(result.reassignedCount).toBe(3)
  })

  it("unarchives a designation via POST", async () => {
    const mockUnarchive = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })

    const mockClient = {
      api: {
        designations: {
          ":id": {
            unarchive: {
              $post: mockUnarchive,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    const result = await api.unarchiveDesignation("desig-1")

    expect(mockUnarchive).toHaveBeenCalledWith({
      param: { id: "desig-1" },
    })
    expect(result.success).toBe(true)
  })

  it("transfers members to target designation via POST", async () => {
    const mockTransfer = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ transferredCount: 2 }),
    })

    const mockClient = {
      api: {
        designations: {
          transfer: {
            $post: mockTransfer,
          },
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    const result = await api.transferMembers({
      targetDesignationId: "desig-target",
      userIds: ["user-1", "user-2"],
    })

    expect(mockTransfer).toHaveBeenCalledWith({
      json: {
        targetDesignationId: "desig-target",
        userIds: ["user-1", "user-2"],
      },
    })
    expect(result.transferredCount).toBe(2)
  })

  it("deletes a designation via DELETE", async () => {
    const mockDelete = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "desig-1",
        name: "Architect",
        description: "System design",
      }),
    })

    const mockClient = {
      api: {
        designations: {
          ":id": {
            $delete: mockDelete,
          },
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    const result = await api.deleteDesignation("desig-1")

    expect(mockDelete).toHaveBeenCalledWith({
      param: { id: "desig-1" },
    })
    expect(result.id).toBe("desig-1")
  })

  it("forwards AbortSignal to Hono RPC init options", async () => {
    const controller = new AbortController()
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })
    const mockPatch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "desig-1", name: "Staff", description: null }),
    })

    const mockClient = {
      api: {
        designations: {
          $get: mockGet,
          ":id": {
            $patch: mockPatch,
          },
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    await api.listDesignations(undefined, { signal: controller.signal })
    await api.updateDesignation(
      "desig-1",
      { name: "Staff" },
      { signal: controller.signal }
    )

    expect(mockGet).toHaveBeenCalledWith(
      { query: {} },
      { init: { signal: controller.signal } }
    )
    expect(mockPatch).toHaveBeenCalledWith(
      { param: { id: "desig-1" }, json: { name: "Staff" } },
      { init: { signal: controller.signal } }
    )
  })
})

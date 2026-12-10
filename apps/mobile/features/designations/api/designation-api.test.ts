import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api-client"

import { createDesignationApi } from "./designation-api"

describe("Designation API client (Mobile)", () => {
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
      json: async () => ({
        success: true,
        reassignedCount: 2,
      }),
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
      remark: "Consolidated",
      reassignTo: "desig-target",
    })

    expect(mockArchive).toHaveBeenCalledWith({
      param: { id: "desig-1" },
      json: { remark: "Consolidated", reassignTo: "desig-target" },
    })
    expect(result.success).toBe(true)
    expect(result.reassignedCount).toBe(2)
  })

  it("unarchives a designation via POST", async () => {
    const mockUnarchive = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
      }),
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

  it("transfers members in bulk via POST", async () => {
    const mockTransfer = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        transferredCount: 3,
      }),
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
      userIds: ["u-1", "u-2", "u-3"],
      targetDesignationId: "desig-target",
    })

    expect(mockTransfer).toHaveBeenCalledWith({
      json: {
        userIds: ["u-1", "u-2", "u-3"],
        targetDesignationId: "desig-target",
      },
    })
    expect(result.transferredCount).toBe(3)
  })

  it("forwards AbortSignal to Hono RPC init options", async () => {
    const controller = new AbortController()
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    const mockClient = {
      api: {
        designations: {
          $get: mockGet,
        },
      },
    } as unknown as ApiClient

    const api = createDesignationApi(mockClient)
    await api.listDesignations(
      { search: "lead" },
      { signal: controller.signal }
    )

    expect(mockGet).toHaveBeenCalledWith(
      { query: { search: "lead" } },
      { init: { signal: controller.signal } }
    )
  })
})

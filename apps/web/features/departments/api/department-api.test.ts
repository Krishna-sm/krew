import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "../../../lib/api-client"
import { createDepartmentApi } from "./department-api"

describe("Department API client", () => {
  it("lists departments with optional query parameters", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { id: "1", name: "Engineering", code: "ENG", slug: "engineering" },
      ],
    })

    const mockClient = {
      api: {
        departments: {
          $get: mockGet,
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    const result = await api.listDepartments({
      search: "eng",
      includeArchived: false,
    })

    expect(mockGet).toHaveBeenCalledWith({
      query: { search: "eng", includeArchived: "false" },
    })
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe("Engineering")
  })

  it("fetches single department by id", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "dept-1",
        name: "Engineering",
        code: "ENG",
        slug: "engineering",
      }),
    })

    const mockClient = {
      api: {
        departments: {
          ":id": {
            $get: mockGet,
          },
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    const result = await api.getDepartment("dept-1")

    expect(mockGet).toHaveBeenCalledWith({
      param: { id: "dept-1" },
    })
    expect(result.id).toBe("dept-1")
  })

  it("fetches single department by slug", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "dept-1",
        name: "Engineering",
        code: "ENG",
        slug: "engineering",
      }),
    })

    const mockClient = {
      api: {
        departments: {
          slug: {
            ":slug": {
              $get: mockGet,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    const result = await api.getDepartmentBySlug("engineering")

    expect(mockGet).toHaveBeenCalledWith({
      param: { slug: "engineering" },
    })
    expect(result.slug).toBe("engineering")
  })

  it("creates a new department via POST", async () => {
    const mockPost = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "new-dept",
        name: "Design",
        code: "DES",
        slug: "design",
      }),
    })

    const mockClient = {
      api: {
        departments: {
          $post: mockPost,
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    const result = await api.addDepartment({
      name: "Design",
      code: "DES",
    })

    expect(mockPost).toHaveBeenCalledWith({
      json: { name: "Design", code: "DES" },
    })
    expect(result.code).toBe("DES")
  })

  it("archives a department with required remark", async () => {
    const mockArchive = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })

    const mockClient = {
      api: {
        departments: {
          ":id": {
            archive: {
              $post: mockArchive,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    const result = await api.archiveDepartment("dept-1", {
      remark: "Merged into product team",
    })

    expect(mockArchive).toHaveBeenCalledWith({
      param: { id: "dept-1" },
      json: { remark: "Merged into product team" },
    })
    expect(result.success).toBe(true)
  })

  it("unarchives an archived department", async () => {
    const mockUnarchive = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })

    const mockClient = {
      api: {
        departments: {
          ":id": {
            unarchive: {
              $post: mockUnarchive,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    const result = await api.unarchiveDepartment("dept-1")

    expect(mockUnarchive).toHaveBeenCalledWith({
      param: { id: "dept-1" },
    })
    expect(result.success).toBe(true)
  })

  it("deletes a department via DELETE", async () => {
    const mockDelete = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "dept-1",
        name: "Engineering",
        code: "ENG",
        slug: "engineering",
      }),
    })

    const mockClient = {
      api: {
        departments: {
          ":id": {
            $delete: mockDelete,
          },
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    const result = await api.deleteDepartment("dept-1")

    expect(mockDelete).toHaveBeenCalledWith({
      param: { id: "dept-1" },
    })
    expect(result.id).toBe("dept-1")
  })

  it("throws formatted error if response is not ok", async () => {
    const mockGet = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        code: "NOT_FOUND",
        message: "Department not found",
      }),
    })

    const mockClient = {
      api: {
        departments: {
          ":id": {
            $get: mockGet,
          },
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    await expect(api.getDepartment("unknown")).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "Department not found",
    })
  })

  it("forwards AbortSignal to Hono RPC init options", async () => {
    const controller = new AbortController()
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })
    const mockPost = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "dept-1", name: "Eng", code: "ENG" }),
    })

    const mockClient = {
      api: {
        departments: {
          $get: mockGet,
          $post: mockPost,
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    await api.listDepartments({ search: "eng" }, { signal: controller.signal })
    await api.addDepartment(
      { name: "Eng", code: "ENG" },
      { signal: controller.signal }
    )

    expect(mockGet).toHaveBeenCalledWith(
      { query: { search: "eng" } },
      { init: { signal: controller.signal } }
    )
    expect(mockPost).toHaveBeenCalledWith(
      { json: { name: "Eng", code: "ENG" } },
      { init: { signal: controller.signal } }
    )
  })
})

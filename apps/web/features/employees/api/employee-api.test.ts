import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api"

import { createEmployeeApi } from "./employee-api"

describe("Employee API client", () => {
  it("deletes an employee via DELETE", async () => {
    const mockDelete = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "emp-1",
        name: "John Doe",
        email: "john@example.com",
      }),
    })

    const mockClient = {
      api: {
        employees: {
          ":id": {
            $delete: mockDelete,
          },
        },
      },
    } as unknown as ApiClient

    const api = createEmployeeApi(mockClient)
    const result = await api.deleteEmployee("emp-1")

    expect(mockDelete).toHaveBeenCalledWith({
      param: { id: "emp-1" },
    })
    expect(result.id).toBe("emp-1")
  })

  it("archives an employee via POST", async () => {
    const mockArchive = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        employee: { id: "emp-1", archivedAt: "2026-01-01T00:00:00Z" },
      }),
    })

    const mockClient = {
      api: {
        employees: {
          ":id": {
            archive: {
              $post: mockArchive,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createEmployeeApi(mockClient)
    const result = await api.archiveEmployee("emp-1", { remark: "Resigned" })

    expect(mockArchive).toHaveBeenCalledWith({
      param: { id: "emp-1" },
      json: { remark: "Resigned" },
    })
    expect(result.success).toBe(true)
  })

  it("unarchives an employee via POST", async () => {
    const mockUnarchive = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        employee: { id: "emp-1", archivedAt: null },
      }),
    })

    const mockClient = {
      api: {
        employees: {
          ":id": {
            unarchive: {
              $post: mockUnarchive,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createEmployeeApi(mockClient)
    const result = await api.unarchiveEmployee("emp-1")

    expect(mockUnarchive).toHaveBeenCalledWith({
      param: { id: "emp-1" },
    })
    expect(result.success).toBe(true)
  })
})

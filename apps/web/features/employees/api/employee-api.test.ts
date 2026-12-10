import { QueryClient } from "@tanstack/react-query"
import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api"

import { createEmployeeApi, employeeApi } from "./employee-api"
import { employeeQuery, employeesQuery } from "./employee-queries"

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

  it("forwards AbortSignal to Hono RPC init options and queryOptions", async () => {
    const controller = new AbortController()
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ available: true }),
    })

    const mockClient = {
      api: {
        employees: {
          "check-availability": {
            $get: mockGet,
          },
        },
      },
    } as unknown as ApiClient

    const api = createEmployeeApi(mockClient)
    await api.checkAvailability(
      { email: "a@b.com" },
      { signal: controller.signal }
    )

    expect(mockGet).toHaveBeenCalledWith(
      { query: { email: "a@b.com" } },
      { init: { signal: controller.signal } }
    )

    const getEmployeesSpy = vi
      .spyOn(employeeApi, "getEmployees")
      .mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
      } as never)
    const getEmployeeSpy = vi
      .spyOn(employeeApi, "getEmployee")
      .mockResolvedValue({ id: "emp-1" } as never)

    try {
      const qc = new QueryClient()
      const listOpts = employeesQuery({ search: "jane" })
      if (typeof listOpts.queryFn !== "function") {
        throw new Error("Expected employeesQuery.queryFn to be a function")
      }
      await listOpts.queryFn({
        queryKey: listOpts.queryKey,
        signal: controller.signal,
        meta: undefined,
        client: qc,
      })
      expect(getEmployeesSpy).toHaveBeenCalledWith(
        { search: "jane" },
        { signal: controller.signal }
      )

      const detailOpts = employeeQuery("emp-1")
      if (typeof detailOpts.queryFn !== "function") {
        throw new Error("Expected employeeQuery.queryFn to be a function")
      }
      await detailOpts.queryFn({
        queryKey: detailOpts.queryKey,
        signal: controller.signal,
        meta: undefined,
        client: qc,
      })
      expect(getEmployeeSpy).toHaveBeenCalledWith("emp-1", {
        signal: controller.signal,
      })
    } finally {
      getEmployeesSpy.mockRestore()
      getEmployeeSpy.mockRestore()
    }
  })
})

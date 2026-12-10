import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api-client"

import { createDepartmentApi } from "./department-api"

describe("Department API client (Mobile)", () => {
  it("forwards AbortSignal to Hono RPC init options", async () => {
    const controller = new AbortController()
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    const mockClient = {
      api: {
        departments: {
          $get: mockGet,
        },
      },
    } as unknown as ApiClient

    const api = createDepartmentApi(mockClient)
    await api.listDepartments({ search: "eng" }, { signal: controller.signal })

    expect(mockGet).toHaveBeenCalledWith(
      { query: { search: "eng" } },
      { init: { signal: controller.signal } }
    )
  })
})

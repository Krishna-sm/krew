import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api-client"

import { createEmployeeApi } from "./employee-api"

describe("Employee API client (Mobile)", () => {
  it("forwards AbortSignal to Hono RPC init options", async () => {
    const controller = new AbortController()
    const mockGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [],
        total: 0,
        page: 1,
        pageSize: 20,
        totalPages: 0,
      }),
    })
    const mockCheck = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ emailAvailable: true, phoneAvailable: true }),
    })

    const mockClient = {
      api: {
        employees: {
          $get: mockGet,
          "check-availability": {
            $get: mockCheck,
          },
        },
      },
    } as unknown as ApiClient

    const api = createEmployeeApi(mockClient)
    await api.getEmployees({ search: "alex" }, { signal: controller.signal })
    await api.checkAvailability(
      { email: "alex@example.com" },
      { signal: controller.signal }
    )

    expect(mockGet).toHaveBeenCalledWith(
      { query: { search: "alex" } },
      { init: { signal: controller.signal } }
    )
    expect(mockCheck).toHaveBeenCalledWith(
      { query: { email: "alex@example.com" } },
      { init: { signal: controller.signal } }
    )
  })
})

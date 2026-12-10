import { QueryClient } from "@tanstack/react-query"
import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api"

import { createShiftApi, shiftApi } from "./shift-api"
import { employeeCalendarQuery, weeklyScheduleQuery } from "./shift-queries"

describe("Shift API client", () => {
  it("forwards AbortSignal to Hono RPC init options and queryOptions", async () => {
    const controller = new AbortController()
    const mockScheduleGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })
    const mockCalendarGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    const mockClient = {
      api: {
        employees: {
          ":id": {
            schedule: { $get: mockScheduleGet },
            calendar: { $get: mockCalendarGet },
          },
        },
      },
    } as unknown as ApiClient

    const api = createShiftApi(mockClient)
    await api.getWeeklySchedule("emp-1", { signal: controller.signal })
    await api.getEmployeeCalendar("emp-1", "2026-12", {
      signal: controller.signal,
    })

    expect(mockScheduleGet).toHaveBeenCalledWith(
      { param: { id: "emp-1" } },
      { init: { signal: controller.signal } }
    )
    expect(mockCalendarGet).toHaveBeenCalledWith(
      { param: { id: "emp-1" }, query: { month: "2026-12" } },
      { init: { signal: controller.signal } }
    )

    const scheduleSpy = vi
      .spyOn(shiftApi, "getWeeklySchedule")
      .mockResolvedValue([])
    const calendarSpy = vi
      .spyOn(shiftApi, "getEmployeeCalendar")
      .mockResolvedValue([])

    try {
      const qc = new QueryClient()
      const scheduleOpts = weeklyScheduleQuery("emp-1")
      if (typeof scheduleOpts.queryFn !== "function") {
        throw new Error("Expected weeklyScheduleQuery.queryFn to be a function")
      }
      await scheduleOpts.queryFn({
        queryKey: scheduleOpts.queryKey,
        signal: controller.signal,
        meta: undefined,
        client: qc,
      })
      expect(scheduleSpy).toHaveBeenCalledWith("emp-1", {
        signal: controller.signal,
      })

      const calOpts = employeeCalendarQuery("emp-1", "2026-12")
      if (typeof calOpts.queryFn !== "function") {
        throw new Error(
          "Expected employeeCalendarQuery.queryFn to be a function"
        )
      }
      await calOpts.queryFn({
        queryKey: calOpts.queryKey,
        signal: controller.signal,
        meta: undefined,
        client: qc,
      })
      expect(calendarSpy).toHaveBeenCalledWith("emp-1", "2026-12", {
        signal: controller.signal,
      })
    } finally {
      scheduleSpy.mockRestore()
      calendarSpy.mockRestore()
    }
  })
})

import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api-client"

import { createHolidayApi } from "./holiday-api"

describe("Holiday API client (Mobile)", () => {
  it("forwards AbortSignal to Hono RPC init options", async () => {
    const controller = new AbortController()
    const upcomingGet = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => [] })
    const holidaysGet = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => [] })
    const poolGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ quota: 2, used: 0, holidays: [] }),
    })
    const selectPost = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ selected: true }),
    })
    const calendarGet = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => [] })

    const mockClient = {
      api: {
        holidays: {
          upcoming: { $get: upcomingGet },
          "restricted-pool": { $get: poolGet },
          "restricted-selection": { $post: selectPost },
        },
        "holiday-calendars": {
          ":id": {
            holidays: { $get: holidaysGet },
          },
        },
        shifts: {
          ":id": {
            calendar: { $get: calendarGet },
          },
        },
      },
    } as unknown as ApiClient

    const api = createHolidayApi(mockClient)

    await api.getUpcomingHolidays(5, { signal: controller.signal })
    await api.listHolidaysByCalendar(
      "cal-1",
      { year: 2026 },
      { signal: controller.signal }
    )
    await api.getRestrictedPool(2026, { signal: controller.signal })
    await api.selectRestrictedHoliday("hol-1", {
      signal: controller.signal,
    })
    await api.getEmployeeMonthCalendar("user-1", "2026-12", {
      signal: controller.signal,
    })

    expect(upcomingGet).toHaveBeenCalledWith(
      { query: { limit: "5" } },
      { init: { signal: controller.signal } }
    )
    expect(holidaysGet).toHaveBeenCalledWith(
      { param: { id: "cal-1" }, query: { year: "2026" } },
      { init: { signal: controller.signal } }
    )
    expect(poolGet).toHaveBeenCalledWith(
      { query: { year: "2026" } },
      { init: { signal: controller.signal } }
    )
    expect(selectPost).toHaveBeenCalledWith(
      { json: { holidayId: "hol-1" } },
      { init: { signal: controller.signal } }
    )
    expect(calendarGet).toHaveBeenCalledWith(
      { param: { id: "user-1" }, query: { month: "2026-12" } },
      { init: { signal: controller.signal } }
    )
  })
})

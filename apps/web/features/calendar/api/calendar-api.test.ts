import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api"

import { createCalendarApi } from "./calendar-api"

describe("Calendar API client", () => {
  it("forwards AbortSignal to work calendar policy, calendar, and holiday endpoints", async () => {
    const controller = new AbortController()
    const mockPolicyGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ weeklyOffDays: [0] }),
    })
    const mockPolicyPut = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ weeklyOffDays: [0, 6] }),
    })
    const mockHolidaysGet = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })
    const mockHolidayDelete = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })

    const mockClient = {
      api: {
        "work-calendar-policy": {
          $get: mockPolicyGet,
          $put: mockPolicyPut,
        },
        "holiday-calendars": {
          ":id": {
            holidays: {
              $get: mockHolidaysGet,
            },
          },
        },
        holidays: {
          ":id": {
            $delete: mockHolidayDelete,
          },
        },
      },
    } as unknown as ApiClient

    const api = createCalendarApi(mockClient)
    await api.getWorkCalendarPolicy({ signal: controller.signal })
    await api.updateWorkCalendarPolicy(
      {
        weeklyOffDays: [0, 6],
        alternateSaturdaysOff: [],
        restrictedHolidayQuota: 2,
        allowWeekendSubstitution: false,
        payrollLockedUntilDate: null,
      },
      { signal: controller.signal }
    )
    await api.listHolidays(
      "cal-1",
      { year: 2026 },
      { signal: controller.signal }
    )
    await api.deleteHoliday("hol-1", { signal: controller.signal })

    expect(mockPolicyGet).toHaveBeenCalledWith(undefined, {
      init: { signal: controller.signal },
    })
    expect(mockPolicyPut).toHaveBeenCalledWith(
      expect.objectContaining({ json: expect.any(Object) }),
      { init: { signal: controller.signal } }
    )
    expect(mockHolidaysGet).toHaveBeenCalledWith(
      {
        param: { id: "cal-1" },
        query: { year: "2026" },
      },
      { init: { signal: controller.signal } }
    )
    expect(mockHolidayDelete).toHaveBeenCalledWith(
      { param: { id: "hol-1" } },
      { init: { signal: controller.signal } }
    )
  })
})

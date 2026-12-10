import type { UpcomingHoliday } from "@krew/contracts-holiday"
import type { IsoDateString } from "@krew/infra/date"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { UpcomingHolidayCard } from "./upcoming-holiday-card"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      params ? `${key}:${JSON.stringify(params)}` : key,
  }),
}))

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}))

vi.mock("expo-router", () => ({
  router: {
    push: vi.fn(),
  },
}))

vi.mock("../api", () => ({
  useUpcomingHolidaysQuery: () => ({
    data: [],
    isLoading: false,
  }),
}))

describe("UpcomingHolidayCard", () => {
  it("renders upcoming holiday section heading, name, date, and rationale without days-left countdown", () => {
    const sampleHoliday: UpcomingHoliday = {
      id: "00000000-0000-4000-8000-000000000021",
      calendarId: "00000000-0000-4000-8000-000000000010",
      name: "Diwali / Deepavali",
      code: "DIWALI_2026",
      date: "2026-11-08" as IsoDateString,
      category: "Festival",
      reason: "Festival of lights and homecoming of Lord Rama.",
      duration: "FULL_DAY",
      isOptional: false,
      notifyEmployees: true,
      dayOfWeek: 0,
      isWeekendClash: true,
      isSubstituted: false,
      substitutedDate: null,
      isSelectedByUser: false,
      daysUntil: 3,
    }

    const html = renderToString(
      <UpcomingHolidayCard holiday={sampleHoliday} isLoading={false} />
    )

    expect(html).toContain("holiday.mobile.upcomingTitle")
    expect(html).toContain("Diwali / Deepavali")
    expect(html).toContain("Festival of lights and homecoming of Lord Rama.")
    expect(html).toContain("08 Nov 2026")
    expect(html).not.toContain("holiday.mobile.inDaysCountdown")
    expect(html).not.toContain("holiday.mobile.todayCountdown")
    expect(html).not.toContain("holiday.mobile.tomorrowCountdown")
  })

  it("renders empty fallback when no upcoming holidays exist", () => {
    const html = renderToString(
      <UpcomingHolidayCard holiday={null} isLoading={false} />
    )
    expect(html).toContain("holiday.mobile.noUpcoming")
  })
})

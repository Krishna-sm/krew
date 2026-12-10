import type {
  HolidayCalendar,
  HolidayResponse,
  WorkCalendarPolicy,
} from "@krew/contracts-holiday"
import type { IsoDateString } from "@krew/infra/date"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { CalendarPageContent } from "./calendar-page-content"
import { WorkWeekPolicyCard } from "./work-week-policy-card"

const mockPolicy: WorkCalendarPolicy = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "India Standard Work Calendar",
  weeklyOffDays: [0],
  alternateSaturdaysOff: [2, 4],
  restrictedHolidayQuota: 2,
  allowWeekendSubstitution: false,
  payrollLockedUntilDate: "2026-10-31" as IsoDateString,
  isDefault: true,
}

const mockCalendar: HolidayCalendar = {
  id: "00000000-0000-4000-8000-000000000010",
  name: "India National Calendar 2026",
  year: 2026,
  countryCode: "IND",
  stateCode: null,
  restrictedHolidayQuota: 2,
  isDefault: true,
  holidayCount: 1,
}

const mockHolidays: HolidayResponse[] = [
  {
    id: "00000000-0000-4000-8000-000000000020",
    calendarId: mockCalendar.id,
    name: "Diwali / Deepavali",
    code: "DIWALI_2026",
    date: "2026-11-08" as IsoDateString,
    category: "Festival",
    reason: "Festival of lights celebrating victory of light over darkness.",
    duration: "FULL_DAY",
    isOptional: false,
    notifyEmployees: true,
    dayOfWeek: 0,
    isWeekendClash: true,
    isSubstituted: false,
    substitutedDate: null,
    isSelectedByUser: false,
  },
]

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  usePermissions: () => ({
    can: () => true,
  }),
}))

vi.mock("../api", () => ({
  useWorkCalendarPolicyQuery: () => ({
    data: mockPolicy,
    isLoading: false,
  }),
  useHolidayCalendarsQuery: () => ({
    data: [mockCalendar],
    isLoading: false,
  }),
  useHolidaysByCalendarQuery: () => ({
    data: mockHolidays,
    isLoading: false,
  }),
  useUpdateWorkCalendarPolicyMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useCreateHolidayCalendarMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useCreateHolidayMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUpdateHolidayMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeleteHolidayMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useCloneHolidaysMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

function createTestClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
}

describe("Web Calendar & Holiday Master Hub", () => {
  it("renders WorkWeekPolicyCard with working day pills and alternate Saturday toggles", () => {
    const html = renderToString(
      <QueryClientProvider client={createTestClient()}>
        <LocalsProvider>
          <WorkWeekPolicyCard policy={mockPolicy} />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("Work-Week &amp; Calendar Rules")
    expect(html).toContain("Mon")
    expect(html).toContain("2nd Sat")
    expect(html).toContain("4th Sat")
  })

  it("renders CalendarPageContent with holiday master table and rationale", () => {
    const html = renderToString(
      <QueryClientProvider client={createTestClient()}>
        <LocalsProvider>
          <CalendarPageContent />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("Work Calendar &amp; Holidays")
    expect(html).toContain("holiday-search-input")
    expect(html).toContain("Diwali / Deepavali")
    expect(html).toContain("Festival of lights")
    expect(html).toContain("Weekend Clash")
  })
})

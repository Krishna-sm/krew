import type {
  HolidayResponse,
  RestrictedHolidayPoolResponse,
} from "@krew/contracts-holiday"
import type { IsoDateString } from "@krew/infra/date"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { HolidayDirectoryScreen } from "./holiday-directory-screen"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      params ? `${key}:${JSON.stringify(params)}` : key,
  }),
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

vi.mock("expo-router", () => ({
  router: {
    canGoBack: () => true,
    back: vi.fn(),
    replace: vi.fn(),
  },
}))

vi.mock("../api", () => ({
  useHolidayCalendarsQuery: () => ({
    data: [],
    isLoading: false,
  }),
  useHolidaysByCalendarQuery: () => ({
    data: [],
    isLoading: false,
    isRefetching: false,
    refetch: vi.fn(),
  }),
  useRestrictedHolidayPoolQuery: () => ({
    data: undefined,
    isLoading: false,
    isRefetching: false,
    refetch: vi.fn(),
  }),
  useToggleRestrictedHolidayMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

describe("HolidayDirectoryScreen", () => {
  it("renders holiday timeline and restricted holiday quota tracker", () => {
    const holidays: HolidayResponse[] = [
      {
        id: "00000000-0000-4000-8000-000000000031",
        calendarId: "00000000-0000-4000-8000-000000000010",
        name: "Republic Day",
        code: "REPUBLIC_DAY_2026",
        date: "2026-01-26" as IsoDateString,
        category: "National Statutory",
        reason: "Commemorates Constitution of India.",
        duration: "FULL_DAY",
        isOptional: false,
        notifyEmployees: true,
        dayOfWeek: 1,
        isWeekendClash: false,
        isSubstituted: false,
        substitutedDate: null,
        isSelectedByUser: false,
      },
      {
        id: "00000000-0000-4000-8000-000000000032",
        calendarId: "00000000-0000-4000-8000-000000000010",
        name: "Onam",
        code: "ONAM_2026",
        date: "2026-08-26" as IsoDateString,
        category: "Optional Floating",
        reason: "Harvest festival of Kerala.",
        duration: "FULL_DAY",
        isOptional: true,
        notifyEmployees: true,
        dayOfWeek: 3,
        isWeekendClash: false,
        isSubstituted: false,
        substitutedDate: null,
        isSelectedByUser: true,
      },
    ]

    const pool: RestrictedHolidayPoolResponse = {
      year: 2026,
      quota: 2,
      usedCount: 1,
      remainingCount: 1,
      holidays: [holidays[1]!],
    }

    const html = renderToString(
      <HolidayDirectoryScreen
        holidaysOverride={holidays}
        restrictedPoolOverride={pool}
        isLoadingOverride={false}
      />
    )

    expect(html).toContain("Republic Day")
    expect(html).toContain("Commemorates Constitution of India.")
    expect(html).toContain("Onam")
    expect(html).toContain("1/2")
    expect(html).toContain("holiday.mobile.selectedOption")
  })
})

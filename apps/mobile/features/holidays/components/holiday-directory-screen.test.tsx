import {
  HOLIDAY_CATEGORIES,
  type HolidayResponse,
  type RestrictedHolidayPoolResponse,
} from "@krew/contracts-holiday"
import type { IsoDateString } from "@krew/infra/date"
import { renderToString } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { HolidayDirectoryScreen } from "./holiday-directory-screen"
import { HolidayFormSheet } from "./holiday-form-sheet"

let mockCanManage = false

vi.mock("@krew/ui-native/components/bottom-sheet", () => {
  const BottomSheet = ({
    open,
    children,
  }: {
    open: boolean
    children: React.ReactNode
  }) => (open ? <>{children}</> : null)
  BottomSheet.Backdrop = () => null
  BottomSheet.Handle = () => null
  BottomSheet.Header = ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  )
  BottomSheet.Title = ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  )
  BottomSheet.CloseButton = () => null
  BottomSheet.Body = ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  )
  BottomSheet.Footer = ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  )
  return { BottomSheet }
})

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

vi.mock("@/lib/access-control", () => ({
  usePermissions: () => ({
    hasPermission: (_resource: string, action: string) =>
      action === "view" ? true : mockCanManage,
  }),
  HasPermission: ({
    action,
    fallback,
    children,
  }: {
    action: string
    fallback: React.ReactNode
    children: React.ReactNode
  }) => {
    const allowed = action === "view" ? true : mockCanManage
    return allowed ? children : fallback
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
}))

const sampleHolidays: HolidayResponse[] = [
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

const samplePool: RestrictedHolidayPoolResponse = {
  year: 2026,
  quota: 2,
  usedCount: 1,
  remainingCount: 1,
  holidays: [sampleHolidays[1]!],
}

describe("HolidayDirectoryScreen", () => {
  beforeEach(() => {
    mockCanManage = false
  })

  it("renders holiday timeline and restricted holiday quota tracker without admin FAB for employees", () => {
    const html = renderToString(
      <HolidayDirectoryScreen
        holidaysOverride={sampleHolidays}
        restrictedPoolOverride={samplePool}
        isLoadingOverride={false}
      />
    )

    expect(html).toContain("holiday.mobile.directoryTitle")
    expect(html).toContain("holidays-search")
    expect(html).toContain("Republic Day")
    expect(html).toContain("Commemorates Constitution of India.")
    expect(html).toContain("Onam")
    expect(html).toContain("1/2")
    expect(html).toContain("holiday.mobile.selectedOption")
    expect(html).not.toContain("holidays-create-fab")
    expect(html).not.toContain("holiday-actions-")
  })

  it("renders create FAB and action menus for super admin / admin", () => {
    mockCanManage = true
    const html = renderToString(
      <HolidayDirectoryScreen
        holidaysOverride={sampleHolidays}
        restrictedPoolOverride={samplePool}
        isLoadingOverride={false}
      />
    )

    expect(html).toContain("holidays-create-fab")
    expect(html).toContain(
      "holiday-actions-00000000-0000-4000-8000-000000000031"
    )
  })
})

describe("HolidayFormSheet", () => {
  it("renders selectable category enum chips without a free-text category input", () => {
    const html = renderToString(
      <HolidayFormSheet
        open={true}
        onOpenChange={vi.fn()}
        calendarId="00000000-0000-4000-8000-000000000010"
        year={2026}
      />
    )

    expect(html).toContain("holiday-form-category-options")
    for (const category of HOLIDAY_CATEGORIES) {
      expect(html).toContain(category)
    }
    expect(html).not.toContain("holiday-form-category-input")
  })
})

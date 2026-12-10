import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import MainHomeRoute from "../../app/(main)/(tabs)/home"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  onRefresh?: () => void
  refreshing?: boolean
  contentContainerStyle?: {
    paddingHorizontal?: number
  }
}

type TestElement = React.ReactElement<TestProps>

const mockRefetch = vi.fn()

vi.mock("@/features/holidays", () => ({
  UpcomingHolidayCard: () => null,
  useTodayScheduleQuery: () => ({
    data: null,
    isLoading: false,
  }),
}))

vi.mock("@/features/permissions", () => ({
  LocationPermissionSheet: () => null,
}))

vi.mock("@/features/punch", () => ({
  PunchCard: () => null,
  usePunchCard: () => ({
    locationSheetProps: {},
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({
      data: {
        user: {
          id: "12345678-abcd",
          name: "Test User",
          image: null,
        },
      },
    }),
  },
}))

vi.mock("@/lib/access-control", () => ({
  usePermissions: () => ({
    hasPermission: () => true,
    isLoading: false,
    isRefetching: false,
    refetch: mockRefetch,
  }),
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
}))

vi.mock("expo-router", () => ({
  router: {
    push: vi.fn(),
  },
}))

describe("MainHomeRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders with RefreshControl and aligned horizontal padding", () => {
    const element = MainHomeRoute() as TestElement

    expect(element.props.testID).toBe("main-home-screen")

    const rootChildren = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const scrollView = rootChildren[1]

    expect(scrollView.props.contentContainerStyle?.paddingHorizontal).toBe(16)

    const refreshControl = (
      scrollView.props as unknown as { refreshControl?: TestElement }
    ).refreshControl
    expect(refreshControl).toBeDefined()
    expect(refreshControl?.props.testID).toBe("home-refresh-control")
    expect(refreshControl?.props.refreshing).toBe(false)

    refreshControl?.props.onRefresh?.()
    expect(mockRefetch).toHaveBeenCalled()
  })
})

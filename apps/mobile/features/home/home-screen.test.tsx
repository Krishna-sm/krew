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

function findByTestID(
  node: React.ReactNode,
  testID: string
): TestElement | undefined {
  if (!React.isValidElement<TestProps>(node)) return undefined
  if (node.props.testID === testID) return node
  for (const child of React.Children.toArray(node.props.children)) {
    const found = findByTestID(child, testID)
    if (found) return found
  }
  return undefined
}

const mockRefetch = vi.fn()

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
    refetch: mockRefetch,
  }),
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
}))

vi.mock("expo-router", () => ({
  router: {
    push: vi.fn(),
  },
}))

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

function withHooks() {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: <T,>(init: T) => [
        typeof init === "function" ? (init as () => T)() : init,
        vi.fn(),
      ],
      useEffect: () => {},
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: () => null,
    }
  }
}

describe("MainHomeRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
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

    // Trigger onRefresh
    refreshControl?.props.onRefresh?.()
    expect(mockRefetch).toHaveBeenCalled()
  })
})

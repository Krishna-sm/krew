import { Redirect, Stack } from "expo-router"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import MainLayout from "@/app/(main)/_layout"
import { AppUpdateHost } from "@/features/app-update"

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

// Mock expo-router
const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  dismissAll: vi.fn(),
  canDismiss: vi.fn(() => false),
}

vi.mock("expo-router", () => ({
  router: {
    push: (...args: unknown[]) => mockRouter.push(...args),
    replace: (...args: unknown[]) => mockRouter.replace(...args),
    back: (...args: unknown[]) => mockRouter.back(...args),
    dismissAll: () => mockRouter.dismissAll(),
    canDismiss: () => mockRouter.canDismiss(),
  },
  Redirect: ({ href }: { href: string }) =>
    React.createElement("RNRedirect", { href }),
  Stack: Object.assign(
    (props: Record<string, unknown>) => React.createElement("RNStack", props),
    {
      Screen: (props: Record<string, unknown>) =>
        React.createElement("RNStackScreen", props),
    }
  ),
  useLocalSearchParams: () => ({}),
}))

// Mock authClient
let mockSession: { data: unknown; isPending: boolean } = {
  data: null,
  isPending: false,
}

vi.mock("../../lib/auth-client", () => ({
  authClient: {
    useSession: () => mockSession,
    getSession: vi.fn(() => Promise.resolve(mockSession)),
    signOut: vi.fn(() => {
      mockSession = { data: null, isPending: false }
      return Promise.resolve()
    }),
    phoneNumber: {
      sendOtp: vi.fn(),
      verify: vi.fn(),
    },
  },
}))

describe("Session Gate ((main)/_layout)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders loading skeleton while session check is in flight", () => {
    mockSession = { data: null, isPending: true }
    const element = MainLayout()
    expect(element.props.testID).toBe("main-loading-skeleton")
  })

  it("redirects to /login when there is no active session", () => {
    mockSession = { data: null, isPending: false }
    const element = MainLayout()
    expect(element.type).toBe(Redirect)
    expect(element.props.href).toBe("/login")
  })

  it("renders Stack navigator and the app update host when user has a valid session", () => {
    mockSession = {
      data: {
        user: { id: "u1", name: "Alice" },
        session: { id: "s1" },
      },
      isPending: false,
    }
    const [stack, updateHost] = React.Children.toArray(
      MainLayout().props.children
    ) as React.ReactElement<{ children?: React.ReactNode }>[]
    expect(stack?.type).toBe(Stack)
    expect(updateHost?.type).toBe(AppUpdateHost)
    const children = React.Children.toArray(
      stack?.props.children
    ) as React.ReactElement<{ name?: string }>[]
    expect(children.length).toBe(1)
    expect(children[0]?.props.name).toBe("(tabs)")
  })
})

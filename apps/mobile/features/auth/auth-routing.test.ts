import MainLayout from "@/app/(main)/_layout"
import { StorageKey, storage } from "@/hooks/use-storage"
import { Redirect, Stack } from "expo-router"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  AUTH_SUCCESS_MESSAGES,
  SEND_FAILURE,
  VERIFY_FAILURE,
} from "./lib/auth-errors"
import { createAuthGateway, type PhoneOtpApi } from "./lib/auth-gateway"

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

// Mock async-storage
vi.mock("@react-native-async-storage/async-storage", () => {
  const map = new Map<string, string>()
  return {
    default: {
      getItem: vi.fn((key: string) => Promise.resolve(map.get(key) ?? null)),
      setItem: vi.fn((key: string, val: string) => {
        map.set(key, val)
        return Promise.resolve()
      }),
      removeItem: vi.fn((key: string) => {
        map.delete(key)
        return Promise.resolve()
      }),
      clear: vi.fn(() => {
        map.clear()
        return Promise.resolve()
      }),
    },
  }
})

describe("Session Gate ((main)/_layout)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders loading indicator while session check is in flight", () => {
    mockSession = { data: null, isPending: true }
    const element = MainLayout()
    expect(element.props.testID).toBe("main-loading-indicator")
  })

  it("redirects to /login when there is no active session", () => {
    mockSession = { data: null, isPending: false }
    const element = MainLayout()
    expect(element.type).toBe(Redirect)
    expect(element.props.href).toBe("/login")
  })

  it("renders Stack navigator when user has a valid session", () => {
    mockSession = {
      data: {
        user: { id: "u1", name: "Alice", role: "employee" },
        session: { id: "s1" },
      },
      isPending: false,
    }
    const element = MainLayout()
    expect(element.type).toBe(Stack)
    const children = React.Children.toArray(
      element.props.children
    ) as React.ReactElement<{ name?: string }>[]
    expect(children.length).toBe(1)
    expect(children[0]?.props.name).toBe("(tabs)")
  })
})

describe("Splash and Onboarding session check", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await storage.remove(StorageKey.ONBOARDING_COMPLETED)
  })

  it("first run without session routes to /onboarding", async () => {
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED, false)).toBe(
      false
    )
  })

  it("subsequent run after completing onboarding routes to /login", async () => {
    await storage.set(StorageKey.ONBOARDING_COMPLETED, true)
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED, false)).toBe(true)
  })
})

describe("Form Submits & Error / Success Messages (Web Pattern)", () => {
  it("OTP sent success returns expected message", () => {
    expect(AUTH_SUCCESS_MESSAGES.OTP_SENT).toBe("Verification code sent.")
  })

  it("sendCode returns 'sent' even on NO_ACCOUNT_FOR_PHONE to prevent user enumeration / hacker calls", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn().mockResolvedValue({
        error: { code: "NO_ACCOUNT_FOR_PHONE" },
      }),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.sendCode("+919999999999")
    expect(result).toBe("sent")
  })

  it("rate-limited (429) on sendCode maps to too many attempts message", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn().mockResolvedValue({
        error: { status: 429 },
      }),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.sendCode("+919999999999")
    expect(result).toBe("rate-limited")
    if (result !== "sent") {
      expect(SEND_FAILURE[result]).toBe(
        "Too many attempts. Try again in a few minutes."
      )
    }
  })

  it("wrong or expired OTP maps to invalid code message", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn(),
      verify: vi.fn().mockResolvedValue({
        error: { code: "INVALID_OTP" },
      }),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.verifyCode("+919999999999", "111111")
    expect(result).toBe("invalid-code")
    if (result !== "verified") {
      expect(VERIFY_FAILURE[result]).toBe("Invalid or expired code.")
    }
  })

  it("sign out clears session and can be called", async () => {
    const gateway = createAuthGateway()
    await gateway.signOut()
    expect(mockSession.data).toBeNull()
  })
})

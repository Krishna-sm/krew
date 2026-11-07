import { runHook } from "@/test/run-hook"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { NetworkAlertHost } from "./network-alert-host"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  open?: boolean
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

let mockSegments: string[] = ["(main)", "home"]
vi.mock("expo-router", () => ({
  useSegments: () => mockSegments,
}))

let mockStatus = "online"
vi.mock("../hooks/use-network-status", () => ({
  useNetworkStatus: () => ({
    status: mockStatus,
    isOnline: mockStatus === "online",
    retry: vi.fn(),
  }),
}))

let mockAlertState = { open: false, onRetry: undefined }
vi.mock("../network-alert-store", () => ({
  useNetworkAlert: () => mockAlertState,
  closeNetworkAlert: vi.fn(),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

describe("NetworkAlertHost", () => {
  beforeEach(() => {
    mockSegments = ["(main)", "home"]
    mockStatus = "online"
    mockAlertState = { open: false, onRetry: undefined }
  })

  it("does not render the offline banner when online", () => {
    mockStatus = "online"
    const { result: element } = runHook(() => NetworkAlertHost())
    expect(findByTestID(element, "network-offline-banner")).toBeUndefined()
  })

  it("renders the offline banner when offline in (main) routes", () => {
    mockStatus = "offline"
    mockSegments = ["(main)", "departments"]
    const { result: element } = runHook(() => NetworkAlertHost())
    const banner = findByTestID(element, "network-offline-banner")
    expect(banner).toBeDefined()
    expect(findByTestID(element, "offline-banner")).toBeDefined()
  })

  it("renders the offline banner when reconnecting in (main) routes", () => {
    mockStatus = "reconnecting"
    mockSegments = ["(main)", "roles"]
    const { result: element } = runHook(() => NetworkAlertHost())
    expect(findByTestID(element, "network-offline-banner")).toBeDefined()
  })

  it("does not render the offline banner on auth routes even when offline", () => {
    mockStatus = "offline"
    mockSegments = ["login"]
    const { result: loginElement } = runHook(() => NetworkAlertHost())
    expect(findByTestID(loginElement, "network-offline-banner")).toBeUndefined()

    mockSegments = ["verify-otp"]
    const { result: otpElement } = runHook(() => NetworkAlertHost())
    expect(findByTestID(otpElement, "network-offline-banner")).toBeUndefined()
  })

  it("renders NoInternetAlert modal when alert open is true", () => {
    mockAlertState = { open: true, onRetry: undefined }
    const { result: element } = runHook(() => NetworkAlertHost())
    const alert = findByTestID(element, "no-internet-alert")
    expect(alert).toBeDefined()
    expect(alert?.props.open).toBe(true)
  })
})

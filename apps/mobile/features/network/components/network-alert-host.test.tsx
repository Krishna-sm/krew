import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { runHook } from "@/test/run-hook"

import { NetworkAlertHost } from "./network-alert-host"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  open?: boolean
  status?: string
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

describe("NetworkAlertHost", () => {
  beforeEach(() => {
    mockStatus = "online"
    mockAlertState = { open: false, onRetry: undefined }
  })

  it("renders NoInternetAlert modal when alert open is false", () => {
    mockAlertState = { open: false, onRetry: undefined }
    const { result: element } = runHook(() => NetworkAlertHost())
    const alert = findByTestID(element, "no-internet-alert")
    expect(alert).toBeDefined()
    expect(alert?.props.open).toBe(false)
  })

  it("renders NoInternetAlert modal when alert open is true", () => {
    mockAlertState = { open: true, onRetry: undefined }
    const { result: element } = runHook(() => NetworkAlertHost())
    const alert = findByTestID(element, "no-internet-alert")
    expect(alert).toBeDefined()
    expect(alert?.props.open).toBe(true)
  })
})

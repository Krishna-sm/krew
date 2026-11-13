import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { runHook } from "@/test/run-hook"

import { NetworkOfflineBanner } from "./network-offline-banner"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  className?: string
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

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) =>
      key === "common.status.offline" ? "No internet connection" : key,
  }),
}))

describe("NetworkOfflineBanner", () => {
  it("renders pure red banner with offline message", () => {
    const { result: element } = runHook(() => NetworkOfflineBanner({}))
    const container = findByTestID(element, "network-offline-banner")
    expect(container).toBeDefined()
    expect(container?.props.className).toContain("bg-red-600")

    const text = findByTestID(element, "offline-banner")
    expect(text).toBeDefined()
    expect(text?.props.children).toBe("No internet connection")
  })

  it("renders custom message when provided", () => {
    const { result: element } = runHook(() =>
      NetworkOfflineBanner({ message: "Custom offline message" })
    )
    const text = findByTestID(element, "offline-banner")
    expect(text).toBeDefined()
    expect(text?.props.children).toBe("Custom offline message")
  })

  it("includes warning circle icon", () => {
    const { result: element } = runHook(() => NetworkOfflineBanner({}))
    const icon = findByTestID(element, "network-offline-banner-icon")
    expect(icon).toBeDefined()
  })
})

import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createHeightStore } from "../internal/bottom-sheet"
import { Alert, type AlertAction } from "./alert"
import { NoInternetAlert } from "./no-internet-alert"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

const close = vi.fn()

function withHooks(context: Record<string, unknown> | null) {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: (init: unknown) => [
        typeof init === "function" ? init() : init,
        vi.fn(),
      ],
      useEffect: (effect: () => void) => effect(),
      useSyncExternalStore: (_subscribe: unknown, get: () => unknown) => get(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: () => context,
    }
  }
}

type Node = React.ReactElement<Record<string, unknown>>

beforeEach(() => {
  withHooks({ close, footerHeight: createHeightStore() })
})

afterEach(() => {
  if (internals) internals.H = null
  vi.clearAllMocks()
})

describe("NoInternetAlert (Native)", () => {
  it("renders Alert with default copy and illustration in brand slot", () => {
    const onOpenChange = vi.fn()
    const element = NoInternetAlert({
      open: true,
      onOpenChange,
    }) as Node

    expect(element.type).toBe(Alert)
    expect(element.props.open).toBe(true)
    expect(element.props.onOpenChange).toBe(onOpenChange)
    expect(element.props.title).toBe("No internet connection")
    expect(element.props.description).toBe(
      "Check your connection and try again."
    )
    expect(element.props.dismissible).toBe(true)
    expect(element.props.testID).toBe("no-internet-alert")

    const brand = element.props.brand as Node
    expect(brand).toBeDefined()
    expect(brand.props.testID).toBe("no-internet-alert-brand")

    const actions = element.props.actions as AlertAction[]
    expect(actions).toHaveLength(1)
    const [action] = actions
    expect(action).toBeDefined()
    expect(action?.children).toBe("Try again")
    expect(action?.variant).toBe("primary")
  })

  it("passes status to the illustration (offline, reconnecting, online)", () => {
    const statuses = ["offline", "reconnecting", "online"] as const

    for (const status of statuses) {
      const element = NoInternetAlert({
        open: true,
        onOpenChange: vi.fn(),
        status,
      }) as Node

      const brand = element.props.brand as Node
      const illustration = React.Children.only(brand.props.children) as Node
      expect(illustration.props.status).toBe(status)
    }
  })

  it("calls onRetry when retry button is pressed in offline status", () => {
    const onRetry = vi.fn()
    const element = NoInternetAlert({
      open: true,
      onOpenChange: vi.fn(),
      status: "offline",
      onRetry,
    }) as Node

    const actions = element.props.actions as AlertAction[]
    const [action] = actions
    expect(action).toBeDefined()
    expect(action?.buttonProps?.loading).toBe(false)
    expect(action?.buttonProps?.disabled).toBe(false)

    action?.onPress?.()
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it("shows loading and prevents pressing twice while status is reconnecting", () => {
    const onRetry = vi.fn()
    const element = NoInternetAlert({
      open: true,
      onOpenChange: vi.fn(),
      status: "reconnecting",
      onRetry,
    }) as Node

    const actions = element.props.actions as AlertAction[]
    const [action] = actions
    expect(action).toBeDefined()
    expect(action?.buttonProps?.loading).toBe(true)
    expect(action?.buttonProps?.disabled).toBe(true)
    // onPress is undefined or guarded while reconnecting
    expect(action?.onPress).toBeUndefined()
    expect(onRetry).not.toHaveBeenCalled()
  })

  it("allows custom title, description, and retryLabel copy", () => {
    const element = NoInternetAlert({
      open: true,
      onOpenChange: vi.fn(),
      title: "Custom Title",
      description: "Custom Description",
      retryLabel: "Try Once More",
    }) as Node

    expect(element.props.title).toBe("Custom Title")
    expect(element.props.description).toBe("Custom Description")

    const actions = element.props.actions as AlertAction[]
    const [action] = actions
    expect(action?.children).toBe("Try Once More")
  })
})

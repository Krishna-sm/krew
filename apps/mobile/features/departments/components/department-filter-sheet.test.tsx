import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DepartmentFilterSheet } from "./department-filter-sheet"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params?.count ? `${key}:${params.count}` : key,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  open?: boolean
  label?: string
  selected?: boolean
  onPress?: () => void
}

type TestElement = React.ReactElement<TestProps>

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
      useSyncExternalStore: () => 0,
    }
  }
}

function findByTestId(element: unknown, testID: string): TestElement | null {
  if (!React.isValidElement(element)) return null
  const el = element as TestElement
  if (el.props?.testID === testID) return el
  const children = React.Children.toArray(el.props?.children)
  for (const child of children) {
    const found = findByTestId(child, testID)
    if (found) return found
  }
  return null
}

describe("DepartmentFilterSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders filter sheet when open is true", () => {
    const onOpenChange = vi.fn()
    const onApply = vi.fn()

    const element = DepartmentFilterSheet({
      open: true,
      onOpenChange,
      onApply,
    }) as TestElement

    expect(element).toBeDefined()
  })

  it("applies status cleanly when apply button is pressed", () => {
    const onOpenChange = vi.fn()
    const onApply = vi.fn()

    let currentStatus = "archived"
    if (internals) {
      internals.H = {
        useRef: <T,>(val: T) => ({ current: val }),
        useState: (init: unknown) => {
          if (init === "active")
            return [currentStatus, (v: string) => (currentStatus = v)]
          return [init, vi.fn()]
        },
        useEffect: () => {},
        useCallback: <T,>(fn: T) => fn,
        useMemo: <T,>(fn: () => T) => fn(),
        useContext: () => null,
        useSyncExternalStore: () => 0,
      }
    }

    const element = DepartmentFilterSheet({
      open: true,
      onOpenChange,
      status: "archived",
      onApply,
    })

    const applyBtn = findByTestId(element, "filter-apply-btn")
    expect(applyBtn).not.toBeNull()
    applyBtn?.props?.onPress?.()

    expect(onApply).toHaveBeenCalledWith({ status: "archived" })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("resets status to active when discard button is pressed", () => {
    let currentStatus = "archived"
    const setStatus = vi.fn((val: string) => {
      currentStatus = val
    })

    if (internals) {
      internals.H = {
        useRef: <T,>(val: T) => ({ current: val }),
        useState: (init: unknown) => {
          if (init === "archived" || init === "active")
            return [currentStatus, setStatus]
          return [init, vi.fn()]
        },
        useEffect: () => {},
        useCallback: <T,>(fn: T) => fn,
        useMemo: <T,>(fn: () => T) => fn(),
        useContext: () => null,
        useSyncExternalStore: () => 0,
      }
    }

    const element = DepartmentFilterSheet({
      open: true,
      onOpenChange: vi.fn(),
      status: "archived",
      onApply: vi.fn(),
    })

    const resetBtn = findByTestId(element, "filter-reset-btn")
    expect(resetBtn).not.toBeNull()
    resetBtn?.props?.onPress?.()

    expect(setStatus).toHaveBeenCalledWith("active")
  })
})

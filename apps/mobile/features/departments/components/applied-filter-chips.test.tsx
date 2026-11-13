import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  AppliedFilterChips,
  formatAppliedFilterLabel,
} from "./applied-filter-chips"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  label?: string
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

describe("formatAppliedFilterLabel", () => {
  it("returns empty string when values array is empty", () => {
    expect(formatAppliedFilterLabel("Status", [])).toBe("")
  })

  it("returns Category: Value when exactly 1 value is present", () => {
    expect(formatAppliedFilterLabel("Status", ["Archived"])).toBe(
      "Status: Archived"
    )
  })

  it("returns Category: Value[0], +n-1 when multiple values are present", () => {
    expect(
      formatAppliedFilterLabel("Status", ["Archived", "Active", "Pending"])
    ).toBe("Status: Archived, +2")
  })
})

describe("AppliedFilterChips component", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null when items is empty", () => {
    const onClearAll = vi.fn()
    const element = AppliedFilterChips({
      items: [],
      onClearAll,
    })
    expect(element).toBeNull()
  })

  it("renders applied chips and clear all button when items exist", () => {
    const onRemoveStatus = vi.fn()
    const onClearAll = vi.fn()

    const element = AppliedFilterChips({
      items: [
        {
          key: "status",
          category: "Status",
          values: ["Archived"],
          onRemove: onRemoveStatus,
        },
      ],
      onClearAll,
    }) as TestElement

    expect(element).not.toBeNull()
    expect(element.props.testID).toBe("applied-filter-chips")
  })
})

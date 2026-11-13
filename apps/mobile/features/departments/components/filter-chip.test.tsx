import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { FilterChip } from "./filter-chip"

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

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  variant?: string
  className?: string
  name?: string
}

type TestElement = React.ReactElement<TestProps>

describe("FilterChip", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders with label and unselected styles", () => {
    const handlePress = vi.fn()
    const element = FilterChip({
      label: "Archived",
      selected: false,
      onPress: handlePress,
      testID: "chip-test",
    }) as TestElement

    expect(element.props.testID).toBe("chip-test")
    expect(element.props.variant).toBe("ghost")
    expect(element.props.className).toContain("bg-transparent")

    element.props.onPress?.()
    expect(handlePress).toHaveBeenCalled()
  })

  it("renders selected state with checkmark icon", () => {
    const element = FilterChip({
      label: "Archived",
      selected: true,
      onPress: vi.fn(),
      testID: "chip-test",
    }) as TestElement

    expect(element.props.variant).toBe("primary")
    expect(element.props.className).toContain("bg-brand-strong")

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const checkIcon = children.find((c) => c.props.testID === "chip-test-check")
    expect(checkIcon).toBeDefined()
    expect(checkIcon?.props.name).toBe("Check")
  })
})

import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { FloatingActionButton } from "./floating-action-button"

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
  accessibilityLabel?: string
  name?: string
}

type TestElement = React.ReactElement<TestProps>

describe("FloatingActionButton", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders with Plus icon and triggers onPress", () => {
    const handlePress = vi.fn()
    const element = FloatingActionButton({
      onPress: handlePress,
      accessibilityLabel: "Add Department",
      testID: "fab-test",
    }) as TestElement

    expect(element.props.testID).toBe("fab-test")
    expect(element.props.variant).toBe("primary")
    expect(element.props.accessibilityLabel).toBe("Add Department")

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const icon = children[0]!
    expect(icon.props.name).toBe("Plus")

    element.props.onPress?.()
    expect(handlePress).toHaveBeenCalledTimes(1)
  })
})

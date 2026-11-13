import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { RoleSummaryResponse } from "../types"
import { RoleCard } from "./role-card"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params?.count !== undefined ? `${key}:${params.count}` : key,
  }),
}))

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

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  accessibilityLabel?: string
}

type TestElement = React.ReactElement<TestProps>

const mockRole: RoleSummaryResponse = {
  id: "role-1",
  name: "Custom Role",
  locked: false,
  memberCount: 3,
}

const mockLockedRole: RoleSummaryResponse = {
  id: "role-2",
  name: "Super Admin",
  locked: true,
  memberCount: 1,
}

describe("RoleCard", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders role pressable element with correct testID and accessibility label", () => {
    const onPress = vi.fn()
    const element = RoleCard({
      role: mockRole,
      onPress,
    }) as TestElement

    expect(element.props.testID).toBe("role-card-role-1")
    expect(element.props.accessibilityLabel).toBe("Custom Role")
    element.props.onPress?.()
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("renders locked role correctly", () => {
    const onPress = vi.fn()
    const element = RoleCard({
      role: mockLockedRole,
      onPress,
    }) as TestElement

    expect(element.props.testID).toBe("role-card-role-2")
    expect(element.props.accessibilityLabel).toBe("Super Admin")
  })
})

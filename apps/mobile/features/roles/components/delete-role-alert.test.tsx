import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { RoleSummaryResponse } from "../types"
import { DeleteRoleAlert } from "./delete-role-alert"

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
  open?: boolean
  actions?: {
    children?: React.ReactNode
    onPress?: () => void
    buttonProps?: { disabled?: boolean }
  }[]
}

type TestElement = React.ReactElement<TestProps>

const mockRoleNoMembers: RoleSummaryResponse = {
  id: "role-1",
  name: "Custom Role",
  locked: false,
  memberCount: 0,
}

const mockRoleWithMembers: RoleSummaryResponse = {
  id: "role-2",
  name: "Role With Members",
  locked: false,
  memberCount: 4,
}

describe("DeleteRoleAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if role is null", () => {
    const element = DeleteRoleAlert({
      open: true,
      onOpenChange: vi.fn(),
      role: null,
      onConfirm: vi.fn(),
    })
    expect(element).toBeNull()
  })

  it("enables delete action when memberCount is 0", () => {
    const onConfirm = vi.fn()
    const element = DeleteRoleAlert({
      open: true,
      onOpenChange: vi.fn(),
      role: mockRoleNoMembers,
      onConfirm,
    }) as TestElement

    expect(element).toBeTruthy()
    const deleteAction = element.props.actions?.[1]
    expect(deleteAction?.buttonProps?.disabled).toBe(false)
  })

  it("disables delete action when role has active members", () => {
    const onConfirm = vi.fn()
    const element = DeleteRoleAlert({
      open: true,
      onOpenChange: vi.fn(),
      role: mockRoleWithMembers,
      onConfirm,
    }) as TestElement

    expect(element).toBeTruthy()
    const deleteAction = element.props.actions?.[1]
    expect(deleteAction?.buttonProps?.disabled).toBe(true)
  })
})

import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DeleteDesignationAlert } from "./delete-designation-alert"

vi.mock("../api/designation-queries", () => ({
  useDeleteDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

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

const mockDesigNoMembers: DesignationSummaryResponse = {
  id: "desig-1",
  name: "Software Engineer",
  description: "Dev",
  departmentId: null,
  headcount: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockDesigWithMembers: DesignationSummaryResponse = {
  id: "desig-2",
  name: "Lead Architect",
  description: "Lead",
  departmentId: null,
  headcount: 3,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

describe("DeleteDesignationAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if designation is null", () => {
    const element = DeleteDesignationAlert({
      open: true,
      onOpenChange: vi.fn(),
      designation: null,
    })
    expect(element).toBeNull()
  })

  it("enables delete action when headcount is 0", () => {
    const element = DeleteDesignationAlert({
      open: true,
      onOpenChange: vi.fn(),
      designation: mockDesigNoMembers,
    }) as TestElement

    expect(element).toBeTruthy()
    const deleteAction = element.props.actions?.[1]
    expect(deleteAction?.buttonProps?.disabled).toBe(false)
  })

  it("disables delete action when designation has members", () => {
    const element = DeleteDesignationAlert({
      open: true,
      onOpenChange: vi.fn(),
      designation: mockDesigWithMembers,
    }) as TestElement

    expect(element).toBeTruthy()
    const deleteAction = element.props.actions?.[1]
    expect(deleteAction?.buttonProps?.disabled).toBe(true)
  })
})

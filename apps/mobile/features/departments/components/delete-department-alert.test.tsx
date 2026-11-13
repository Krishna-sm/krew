import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { DepartmentSummaryResponse } from "../types"
import { DeleteDepartmentAlert } from "./delete-department-alert"

vi.mock("../api/department-queries", () => ({
  useDeleteDepartmentMutation: () => ({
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

const mockDeptNoMembers: DepartmentSummaryResponse = {
  id: "dept-1",
  name: "Engineering",
  code: "ENG",
  slug: "engineering",
  description: "Software team",
  leadId: null,
  lead: null,
  memberCount: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockDeptWithMembers: DepartmentSummaryResponse = {
  id: "dept-2",
  name: "Operations",
  code: "OPS",
  slug: "operations",
  description: "Ops team",
  leadId: null,
  lead: null,
  memberCount: 5,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

describe("DeleteDepartmentAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if department is null", () => {
    const element = DeleteDepartmentAlert({
      open: true,
      onOpenChange: vi.fn(),
      department: null,
    })
    expect(element).toBeNull()
  })

  it("enables delete action when memberCount is 0", () => {
    const element = DeleteDepartmentAlert({
      open: true,
      onOpenChange: vi.fn(),
      department: mockDeptNoMembers,
    }) as TestElement

    expect(element).toBeTruthy()
    const deleteAction = element.props.actions?.[1]
    expect(deleteAction?.buttonProps?.disabled).toBe(false)
  })

  it("disables delete action when department has members", () => {
    const element = DeleteDepartmentAlert({
      open: true,
      onOpenChange: vi.fn(),
      department: mockDeptWithMembers,
    }) as TestElement

    expect(element).toBeTruthy()
    const deleteAction = element.props.actions?.[1]
    expect(deleteAction?.buttonProps?.disabled).toBe(true)
  })
})

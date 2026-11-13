import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { DepartmentSummaryResponse } from "../types"
import { ArchiveDepartmentSheet } from "./archive-department-sheet"

const mockArchiveMutateAsync = vi.fn()

vi.mock("../api/department-queries", () => ({
  useArchiveDepartmentMutation: () => ({
    mutateAsync: mockArchiveMutateAsync,
    isPending: false,
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("@krew/ui-native/components/toast", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  open?: boolean
}

type TestElement = React.ReactElement<TestProps>

const mockActiveDeptWithMembers: DepartmentSummaryResponse = {
  id: "dept-members",
  name: "Mobile Team",
  code: "MOB",
  slug: "mobile-team",
  description: "Mobile team",
  lead: null,
  leadId: null,
  memberCount: 3,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

const mockEmptyDept: DepartmentSummaryResponse = {
  id: "dept-empty",
  name: "Legacy Support",
  code: "LEG",
  slug: "legacy-support",
  description: "Empty legacy dept",
  lead: null,
  leadId: null,
  memberCount: 0,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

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

describe("ArchiveDepartmentSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if department is null", () => {
    const element = ArchiveDepartmentSheet({
      open: true,
      onOpenChange: vi.fn(),
      department: null,
    })
    expect(element).toBeNull()
  })

  it("renders warning alert if department has active members", () => {
    const handleOpenChange = vi.fn()
    const element = ArchiveDepartmentSheet({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockActiveDeptWithMembers,
    }) as TestElement

    expect(element.props.testID).toBe("archive-department-warning-alert")
  })

  it("renders bottom sheet with remark input if department has 0 members", () => {
    const handleOpenChange = vi.fn()
    const element = ArchiveDepartmentSheet({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockEmptyDept,
    }) as TestElement

    expect(element).toBeDefined()
    expect(element.props.open).toBe(true)
  })
})

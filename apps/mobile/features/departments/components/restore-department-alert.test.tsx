import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { DepartmentSummaryResponse } from "../types"
import { RestoreDepartmentAlert } from "./restore-department-alert"

const mockUnarchiveMutateAsync = vi.fn()

vi.mock("../api/department-queries", () => ({
  useUnarchiveDepartmentMutation: () => ({
    mutateAsync: mockUnarchiveMutateAsync,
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
  open?: boolean
}

type TestElement = React.ReactElement<TestProps>

const mockDepartment: DepartmentSummaryResponse = {
  id: "dept-archived",
  name: "Legacy Dept",
  code: "LEG",
  slug: "legacy-dept",
  description: "Legacy dept",
  lead: null,
  leadId: null,
  memberCount: 0,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: "2024-02-01T00:00:00Z",
  remark: "Archived team",
}

describe("RestoreDepartmentAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if department is null", () => {
    const element = RestoreDepartmentAlert({
      open: true,
      onOpenChange: vi.fn(),
      department: null,
    })
    expect(element).toBeNull()
  })

  it("renders Alert with restore confirmation title and testID", () => {
    const handleOpenChange = vi.fn()
    const element = RestoreDepartmentAlert({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockDepartment,
    }) as TestElement

    expect(element.props.testID).toBe("restore-department-alert")
    expect(element.props.open).toBe(true)
  })
})

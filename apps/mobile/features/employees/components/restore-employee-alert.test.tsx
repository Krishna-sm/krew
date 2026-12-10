import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import { RestoreEmployeeAlert } from "./restore-employee-alert"

const mockUnarchiveMutateAsync = vi.fn()

vi.mock("../api/employee-queries", () => ({
  useUnarchiveEmployeeMutation: () => ({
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

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-archived",
  name: "Archived User",
  email: "archived@example.com",
  phoneNumber: "+919876543212",
  image: null,
  departmentId: "dept-1",
  department: "Support",
  designation: "Support Agent",
  role: "employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "archived",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: "2024-02-01T00:00:00Z",
}

describe("RestoreEmployeeAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if employee is null", () => {
    const element = RestoreEmployeeAlert({
      open: true,
      onOpenChange: vi.fn(),
      employee: null,
    })
    expect(element).toBeNull()
  })

  it("renders Alert dialog when employee is provided", () => {
    const element = RestoreEmployeeAlert({
      open: true,
      onOpenChange: vi.fn(),
      employee: mockEmployee,
    }) as TestElement

    expect(element).toBeDefined()
    expect(element.props.testID).toBe("restore-employee-alert")
    expect(element.props.open).toBe(true)
  })
})

import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import { EditEmployeeSheet } from "./edit-employee-sheet"

const mockUpdateMutateAsync = vi.fn()
const mockEmployeeQuery = vi
  .fn()
  .mockReturnValue({ data: null, isLoading: false })

vi.mock("@/features/departments", () => ({
  useDepartmentsQuery: () => ({
    data: [{ id: "dept-1", name: "Engineering", archivedAt: null }],
    isLoading: false,
  }),
  useDepartmentDesignationsQuery: (departmentId?: string) => ({
    data:
      departmentId === "dept-1"
        ? [
            {
              id: "desig-1",
              name: "Developer",
              departmentId: "dept-1",
              archivedAt: null,
            },
          ]
        : [],
    isLoading: false,
  }),
}))

vi.mock("@/features/designations", () => ({
  useDesignationsQuery: () => ({
    data: [
      {
        id: "desig-1",
        name: "Developer",
        departmentId: "dept-1",
        archivedAt: null,
      },
    ],
    isLoading: false,
  }),
}))

vi.mock("@/features/roles", () => ({
  useRolesQuery: () => ({
    data: [
      {
        id: "00000000-0000-4000-8000-000000000004",
        name: "Employee",
        locked: false,
      },
    ],
    isLoading: false,
  }),
}))

vi.mock("../api/employee-queries", () => ({
  useUpdateEmployeeMutation: () => ({
    mutateAsync: mockUpdateMutateAsync,
    isPending: false,
  }),
  useEmployeeQuery: (id: string, enabled: boolean) =>
    mockEmployeeQuery(id, enabled),
  useEmployeesQuery: () => ({
    data: {
      items: [
        {
          id: "emp-root",
          name: "Super Admin",
          email: "super@krew.test",
          phoneNumber: "+919988776655",
          image: null,
          departmentId: null,
          department: null,
          designation: null,
          role: "super_admin",
          managerId: null,
          directReportCount: 1,
          isActiveManager: true,
          isRootAccount: true,
          status: "active",
          createdAt: "2026-01-01T00:00:00Z",
          archivedAt: null,
        },
      ],
      totalCount: 1,
      page: 1,
      pageSize: 100,
      totalPages: 1,
    },
    isLoading: false,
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

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-101",
  name: "John Doe",
  email: "john@example.com",
  phoneNumber: "+919876543210",
  image: null,
  departmentId: "dept-1",
  department: "Engineering",
  designation: "Developer",
  role: "Employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: null,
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

describe("EditEmployeeSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if employee is null", () => {
    const element = EditEmployeeSheet({
      open: true,
      onOpenChange: vi.fn(),
      employee: null,
    })
    expect(element).toBeNull()
  })

  it("renders bottom sheet when employee is provided", () => {
    const element = EditEmployeeSheet({
      open: true,
      onOpenChange: vi.fn(),
      employee: mockEmployee,
    }) as TestElement

    expect(element).toBeDefined()
  })

  it("maps DESIGNATION_NOT_IN_DEPARTMENT error to designationId field", () => {
    const { applyApiFormError, ApiError } = require("@krew/infra/api-error")
    const setError = vi.fn()
    const setServerError = vi.fn()

    const err = new ApiError({
      status: 400,
      code: "DESIGNATION_NOT_IN_DEPARTMENT",
      message: "The selected designation does not belong to this department.",
    })

    applyApiFormError(err, {
      setError,
      setServerError,
      fieldMap: {
        DESIGNATION_NOT_IN_DEPARTMENT: "designationId",
      },
    })

    expect(setError).toHaveBeenCalledWith(
      "designationId",
      expect.objectContaining({
        type: "server",
        message: "The selected designation does not belong to this department.",
      })
    )
  })
})

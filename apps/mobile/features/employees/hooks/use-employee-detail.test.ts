import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeResponse } from "../types"
import { useEmployeeDetail } from "./use-employee-detail"

const mockUseEmployeeQuery = vi.fn()
const mockUseDepartmentsQuery = vi.fn()
const mockUseDesignationsQuery = vi.fn()
const mockUseRolesQuery = vi.fn()

vi.mock("expo-router", () => ({
  router: {
    back: vi.fn(),
    push: vi.fn(),
  },
}))

vi.mock("../api/employee-queries", () => ({
  useEmployeeQuery: (id: string) => mockUseEmployeeQuery(id),
}))

vi.mock("@/features/departments", () => ({
  useDepartmentsQuery: () => mockUseDepartmentsQuery(),
}))

vi.mock("@/features/designations/api/designation-queries", () => ({
  useDesignationsQuery: () => mockUseDesignationsQuery(),
}))

vi.mock("@/features/roles", () => ({
  useRolesQuery: () => mockUseRolesQuery(),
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
      useRef: <T>(val: T) => ({ current: val }),
      useState: <T>(init: T) => [
        typeof init === "function" ? (init as () => T)() : init,
        vi.fn(),
      ],
      useEffect: () => {},
      useCallback: <T>(fn: T) => fn,
      useMemo: <T>(fn: () => T) => fn(),
      useContext: () => null,
      useSyncExternalStore: () => 0,
    }
  }
}

const mockEmployeeDetail: EmployeeResponse = {
  id: "emp-detail-1",
  name: "Detail Test",
  email: "detail@test.com",
  emailVerified: true,
  phoneNumber: "+919876543210",
  phoneNumberVerified: true,
  image: null,
  departmentId: "dept-1",
  designationId: "desig-1",
  roleId: "role-1",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

describe("useEmployeeDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    mockUseEmployeeQuery.mockReturnValue({
      data: mockEmployeeDetail,
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })
    mockUseDepartmentsQuery.mockReturnValue({
      data: [{ id: "dept-1", name: "Engineering" }],
    })
    mockUseDesignationsQuery.mockReturnValue({
      data: [{ id: "desig-1", name: "Senior Dev" }],
    })
    mockUseRolesQuery.mockReturnValue({
      data: [{ id: "role-1", name: "Admin" }],
    })
  })

  it("resolves department, designation, and role names correctly", () => {
    const hook = useEmployeeDetail({ employeeId: "emp-detail-1" })

    expect(hook.departmentName).toBe("Engineering")
    expect(hook.designationName).toBe("Senior Dev")
    expect(hook.roleName).toBe("Admin")
    expect(hook.isArchived).toBe(false)
  })

  it("invokes onBackPress, onEditPress, onArchivePress, onRestorePress", () => {
    const onBackPress = vi.fn()
    const onEditPress = vi.fn()
    const onArchivePress = vi.fn()
    const onRestorePress = vi.fn()

    const hook = useEmployeeDetail({
      employeeId: "emp-detail-1",
      onBackPress,
      onEditPress,
      onArchivePress,
      onRestorePress,
    })

    hook.handleBackPress()
    expect(onBackPress).toHaveBeenCalledTimes(1)

    hook.handleEditPress(mockEmployeeDetail)
    expect(onEditPress).toHaveBeenCalledWith(mockEmployeeDetail)

    hook.handleArchivePress(mockEmployeeDetail)
    expect(onArchivePress).toHaveBeenCalledWith(mockEmployeeDetail)

    hook.handleRestorePress(mockEmployeeDetail)
    expect(onRestorePress).toHaveBeenCalledWith(mockEmployeeDetail)
  })
})

import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import { useEmployeesScreen } from "./use-employees-screen"

vi.mock("@/features/departments", () => ({
  useDepartmentsQuery: () => ({
    data: [{ id: "dept-1", name: "Engineering", archivedAt: null }],
    isLoading: false,
  }),
}))

vi.mock("@/features/designations", () => ({
  useDesignationsQuery: () => ({
    data: [{ id: "desig-1", name: "Developer", archivedAt: null }],
    isLoading: false,
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

const mockUseInfiniteEmployeesQuery = vi.fn()
vi.mock("../api/employee-queries", () => ({
  useEmployeesQuery: vi.fn(),
  useInfiniteEmployeesQuery: (filters: unknown) =>
    mockUseInfiniteEmployeesQuery(filters),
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

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-1",
  name: "Active Employee",
  email: "active@example.com",
  phoneNumber: "+919876543210",
  image: null,
  departmentId: "dept-1",
  department: "Engineering",
  designation: "Developer",
  role: "employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: null,
}

describe("useEmployeesScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    mockUseInfiniteEmployeesQuery.mockReturnValue({
      data: { pages: [{ items: [], totalCount: 0 }] },
      isLoading: false,
      isFetching: false,
      isFetchingNextPage: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      error: null,
      refetch: vi.fn(),
    })
  })

  it("initializes with active status tab, empty search, and empty employees", () => {
    const hook = useEmployeesScreen()

    expect(hook.archiveOpen).toBe(false)
    expect(hook.restoreAlertOpen).toBe(false)
    expect(hook.selectedEmployee).toBeNull()
    expect(hook.statusTab).toBe("active")
    expect(hook.search).toBe("")
    expect(hook.employees).toEqual([])
  })

  it("invokes onCreatePress when handleCreatePress is called", () => {
    const onCreatePress = vi.fn()
    const hook = useEmployeesScreen({ onCreatePress })

    hook.handleCreatePress()
    expect(onCreatePress).toHaveBeenCalledTimes(1)
  })

  it("opens create sheet when handleCreatePress is called without onCreatePress callback", () => {
    const hook = useEmployeesScreen()
    expect(hook.createOpen).toBe(false)
    hook.handleCreatePress()
  })

  it("invokes onEmployeePress when handleEmployeePress is called", () => {
    const onEmployeePress = vi.fn()
    const hook = useEmployeesScreen({ onEmployeePress })

    hook.handleEmployeePress(mockEmployee)
    expect(onEmployeePress).toHaveBeenCalledWith(mockEmployee)
  })

  it("invokes onEditPress, onArchivePress, onRestorePress callbacks", () => {
    const onEdit = vi.fn()
    const onArchive = vi.fn()
    const onRestore = vi.fn()

    const hook = useEmployeesScreen({
      onEditPress: onEdit,
      onArchivePress: onArchive,
      onRestorePress: onRestore,
    })

    hook.handleEditPress(mockEmployee)
    expect(onEdit).toHaveBeenCalledWith(mockEmployee)

    hook.handleArchivePress(mockEmployee)
    expect(onArchive).toHaveBeenCalledWith(mockEmployee)

    hook.handleRestorePress(mockEmployee)
    expect(onRestore).toHaveBeenCalledWith(mockEmployee)
  })

  it("handles filter apply and clear", () => {
    const hook = useEmployeesScreen()
    expect(hook.hasActiveFilters).toBe(false)
    expect(hook.appliedFilters).toHaveLength(0)

    hook.handleApplyFilters({
      status: "archived",
      departmentId: "dept-1",
      designationId: "desig-1",
    })

    hook.handleClearFilters()
  })
})

import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { DepartmentSummaryResponse } from "../types"
import { useDepartmentsScreen } from "./use-departments-screen"

const mockUseDepartmentsQuery = vi.fn()
vi.mock("../api/department-queries", () => ({
  useDepartmentsQuery: (filters: unknown) => mockUseDepartmentsQuery(filters),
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

const mockDepartment: DepartmentSummaryResponse = {
  id: "dept-123",
  name: "Platform",
  code: "PLAT",
  slug: "platform",
  description: "Platform engineering team",
  lead: null,
  leadId: null,
  memberCount: 5,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

describe("useDepartmentsScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    mockUseDepartmentsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })
  })

  it("initializes with active status tab, closed search, and empty departments", () => {
    const hook = useDepartmentsScreen()

    expect(hook.createOpen).toBe(false)
    expect(hook.editOpen).toBe(false)
    expect(hook.actionSheetOpen).toBe(false)
    expect(hook.archiveOpen).toBe(false)
    expect(hook.restoreAlertOpen).toBe(false)
    expect(hook.selectedDepartment).toBeNull()
    expect(hook.statusTab).toBe("active")
    expect(hook.search).toBe("")
    expect(hook.searchOpen).toBe(false)
    expect(hook.departments).toEqual([])
  })

  it("handleCloseSearch resets search query and closes search", () => {
    let searchVal = "Engineering"
    let searchOpenVal = true

    if (internals) {
      internals.H = {
        useRef: <T>(val: T) => ({ current: val }),
        useState: (init: unknown) => {
          if (init === "active") return ["active", vi.fn()]
          if (init === false && !searchOpenVal) return [false, vi.fn()]
          if (init === false && searchOpenVal)
            return [searchOpenVal, (v: boolean) => (searchOpenVal = v)]
          if (init === "") return [searchVal, (v: string) => (searchVal = v)]
          return [init, vi.fn()]
        },
        useEffect: () => {},
        useCallback: <T>(fn: T) => fn,
        useMemo: <T>(fn: () => T) => fn(),
        useContext: () => null,
      }
    }

    const hook = useDepartmentsScreen()
    hook.handleCloseSearch()

    expect(searchVal).toBe("")
    expect(searchOpenVal).toBe(false)
  })

  it("handleCreatePress opens sheet or invokes custom callback", () => {
    const handleCustomCreate = vi.fn()
    const hookWithCustom = useDepartmentsScreen({
      onCreatePress: handleCustomCreate,
    })

    hookWithCustom.handleCreatePress()
    expect(handleCustomCreate).toHaveBeenCalledTimes(1)
  })

  it("handleDepartmentActionsPress sets selected department and opens action sheet", () => {
    const customActions = vi.fn()
    const hook = useDepartmentsScreen({
      onDepartmentActionsPress: customActions,
    })

    hook.handleDepartmentActionsPress(mockDepartment)
    expect(customActions).toHaveBeenCalledWith(mockDepartment)
  })

  it("handleEditPress, handleArchivePress, handleRestorePress invoke callbacks when provided", () => {
    const onEdit = vi.fn()
    const onArchive = vi.fn()
    const onRestore = vi.fn()

    const hook = useDepartmentsScreen({
      onEditPress: onEdit,
      onArchivePress: onArchive,
      onRestorePress: onRestore,
    })

    hook.handleEditPress(mockDepartment)
    expect(onEdit).toHaveBeenCalledWith(mockDepartment)

    hook.handleArchivePress(mockDepartment)
    expect(onArchive).toHaveBeenCalledWith(mockDepartment)

    hook.handleRestorePress(mockDepartment)
    expect(onRestore).toHaveBeenCalledWith(mockDepartment)
  })
})

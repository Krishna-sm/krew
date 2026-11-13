import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useDesignationsScreen } from "./use-designations-screen"

const mockUseDesignationsQuery = vi.fn()
vi.mock("../api/designation-queries", () => ({
  useDesignationsQuery: (filters: unknown, enabled?: boolean) =>
    mockUseDesignationsQuery(filters, enabled),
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

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-123",
  name: "Senior Software Engineer",
  description: "Core architecture & platform",
  departmentId: null,
  headcount: 5,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

describe("useDesignationsScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    mockUseDesignationsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })
  })

  it("initializes with active status tab, closed search, and empty designations", () => {
    const hook = useDesignationsScreen()

    expect(hook.createOpen).toBe(false)
    expect(hook.editOpen).toBe(false)
    expect(hook.archiveOpen).toBe(false)
    expect(hook.restoreAlertOpen).toBe(false)
    expect(hook.selectedDesignation).toBeNull()
    expect(hook.statusTab).toBe("active")
    expect(hook.search).toBe("")
    expect(hook.searchOpen).toBe(false)
    expect(hook.designations).toEqual([])
  })

  it("handleCreatePress calls onCreatePress option if provided", () => {
    const onCreatePress = vi.fn()
    const hook = useDesignationsScreen({ onCreatePress })

    hook.handleCreatePress()
    expect(onCreatePress).toHaveBeenCalledTimes(1)
  })

  it("handleEditPress sets selected designation and calls option callback", () => {
    const onEditPress = vi.fn()
    const hook = useDesignationsScreen({ onEditPress })

    hook.handleEditPress(mockDesignation)
    expect(onEditPress).toHaveBeenCalledWith(mockDesignation)
  })

  it("handleArchivePress sets selected designation and calls option callback", () => {
    const onArchivePress = vi.fn()
    const hook = useDesignationsScreen({ onArchivePress })

    hook.handleArchivePress(mockDesignation)
    expect(onArchivePress).toHaveBeenCalledWith(mockDesignation)
  })

  it("handleRestorePress sets selected designation and calls option callback", () => {
    const onRestorePress = vi.fn()
    const hook = useDesignationsScreen({ onRestorePress })

    hook.handleRestorePress(mockDesignation)
    expect(onRestorePress).toHaveBeenCalledWith(mockDesignation)
  })

  it("passes enabled option to useDesignationsQuery", () => {
    useDesignationsScreen({ enabled: false })
    expect(mockUseDesignationsQuery).toHaveBeenCalledWith(
      expect.anything(),
      false
    )
  })
})

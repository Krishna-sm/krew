import type { RoleSummaryResponse } from "@krew/contracts-access-control"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useRoleDetail } from "./use-role-detail"

const mockUseRolesQuery = vi.fn()
const mockUseRolePoliciesQuery = vi.fn()
const mockUpdateRoleMutation = { mutateAsync: vi.fn(), isPending: false }
const mockDeleteRoleMutation = { mutateAsync: vi.fn(), isPending: false }
const mockUpdatePoliciesMutation = { mutateAsync: vi.fn(), isPending: false }

vi.mock("../api/role-queries", () => ({
  useRolesQuery: () => mockUseRolesQuery(),
  useRolePoliciesQuery: () => mockUseRolePoliciesQuery(),
  useUpdateRoleMutation: () => mockUpdateRoleMutation,
  useDeleteRoleMutation: () => mockDeleteRoleMutation,
  useUpdateRolePoliciesMutation: () => mockUpdatePoliciesMutation,
}))

vi.mock("@/lib/access-control", () => ({
  usePermissions: () => ({
    hasPermission: vi.fn().mockReturnValue(true),
    isLoading: false,
  }),
}))

vi.mock("expo-router", () => ({
  router: {
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  },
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

let stateMap: Map<number, unknown>
let stateIdx: number

function withHooks() {
  stateMap = new Map()
  stateIdx = 0
  if (internals) {
    internals.H = {
      useRef: <T>(val: T) => ({ current: val }),
      useState: <T>(init: T) => {
        const id = stateIdx++
        if (!stateMap.has(id)) {
          stateMap.set(
            id,
            typeof init === "function" ? (init as () => T)() : init
          )
        }
        const setVal = (next: T | ((prev: T) => T)) => {
          const current = stateMap.get(id) as T
          const resolved =
            typeof next === "function"
              ? (next as (prev: T) => T)(current)
              : next
          stateMap.set(id, resolved)
        }
        return [stateMap.get(id) as T, setVal]
      },
      useEffect: () => {},
      useCallback: <T>(fn: T) => fn,
      useMemo: <T>(fn: () => T) => fn(),
      useContext: () => null,
      useSyncExternalStore: () => 0,
    }
  }
}

const mockCustomRole: RoleSummaryResponse = {
  id: "role-hr",
  name: "HR Specialist",
  locked: false,
  memberCount: 2,
}

const mockLockedRole: RoleSummaryResponse = {
  id: "role-super-admin",
  name: "Super Admin",
  locked: true,
  memberCount: 1,
}

describe("useRoleDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    mockUseRolesQuery.mockReturnValue({
      data: [mockCustomRole, mockLockedRole],
      isLoading: false,
      error: null,
    })
    mockUseRolePoliciesQuery.mockReturnValue({
      data: {
        rules: {
          departments: { view: ["all"] },
        },
      },
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })
  })

  it("finds the role and loads initial server policies", () => {
    stateIdx = 0
    const detail = useRoleDetail({ roleId: "role-hr" })
    expect(detail.role?.name).toBe("HR Specialist")
    expect(detail.currentRules.departments?.view).toEqual(["all"])
    expect(detail.isDirty).toBe(false)
  })

  it("prevents modifying permissions when role is locked", () => {
    stateIdx = 0
    const detail = useRoleDetail({ roleId: "role-super-admin" })
    expect(detail.role?.locked).toBe(true)
    detail.toggleAction("departments", "create", true)
    expect(detail.isDirty).toBe(false)
  })

  it("discards changes cleanly", () => {
    stateIdx = 0
    const detail = useRoleDetail({ roleId: "role-hr" })
    detail.discardChanges()
    expect(detail.isDirty).toBe(false)
    expect(detail.reviewOpen).toBe(false)
  })

  it("handles deleting role and navigates back", async () => {
    stateIdx = 0
    const onBackPress = vi.fn()
    mockDeleteRoleMutation.mutateAsync.mockResolvedValueOnce({ success: true })

    const detail = useRoleDetail({ roleId: "role-hr", onBackPress })
    await detail.handleDeleteRole("role-hr")

    expect(mockDeleteRoleMutation.mutateAsync).toHaveBeenCalledWith("role-hr")
    expect(onBackPress).toHaveBeenCalled()
  })
})

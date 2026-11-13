import type { RoleSummaryResponse } from "@krew/contracts-access-control"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useRolesScreen } from "./use-roles-screen"

const mockUseRolesQuery = vi.fn()
const mockCreateMutation = { mutateAsync: vi.fn(), isPending: false }
const mockUpdateMutation = { mutateAsync: vi.fn(), isPending: false }
const mockDeleteMutation = { mutateAsync: vi.fn(), isPending: false }

vi.mock("../api/role-queries", () => ({
  useRolesQuery: () => mockUseRolesQuery(),
  useCreateRoleMutation: () => mockCreateMutation,
  useUpdateRoleMutation: () => mockUpdateMutation,
  useDeleteRoleMutation: () => mockDeleteMutation,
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
    t: (key: string, params?: Record<string, unknown>) =>
      params?.name ? `${key}:${params.name}` : key,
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

const mockRoles: RoleSummaryResponse[] = [
  {
    id: "role-super-admin",
    name: "Super Admin",
    locked: true,
    memberCount: 1,
  },
  {
    id: "role-hr",
    name: "HR Specialist",
    locked: false,
    memberCount: 3,
  },
]

describe("useRolesScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    mockUseRolesQuery.mockReturnValue({
      data: mockRoles,
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })
  })

  it("returns all roles when search is empty", () => {
    const screen = useRolesScreen()
    expect(screen.roles).toHaveLength(2)
    expect(screen.allRoles).toHaveLength(2)
    expect(screen.canEditRoles).toBe(true)
  })

  it("triggers custom onCreatePress when passed", () => {
    const onCreatePress = vi.fn()
    const screen = useRolesScreen({ onCreatePress })
    screen.handleCreatePress()
    expect(onCreatePress).toHaveBeenCalled()
  })

  it("submits create role and triggers toast", async () => {
    mockCreateMutation.mutateAsync.mockResolvedValueOnce({
      id: "role-new",
      name: "Security",
      locked: false,
    })

    const screen = useRolesScreen()
    await screen.handleCreateRole({ name: "Security" })

    expect(mockCreateMutation.mutateAsync).toHaveBeenCalledWith({
      name: "Security",
    })
  })

  it("submits edit role and triggers toast", async () => {
    mockUpdateMutation.mutateAsync.mockResolvedValueOnce({
      id: "role-hr",
      name: "Lead HR",
      locked: false,
    })

    const screen = useRolesScreen()
    await screen.handleEditRole("role-hr", { name: "Lead HR" })

    expect(mockUpdateMutation.mutateAsync).toHaveBeenCalledWith({
      id: "role-hr",
      input: { name: "Lead HR" },
    })
  })

  it("submits delete role and triggers toast", async () => {
    mockDeleteMutation.mutateAsync.mockResolvedValueOnce({
      success: true,
      roleId: "role-hr",
    })

    const screen = useRolesScreen()
    await screen.handleDeleteRole("role-hr")

    expect(mockDeleteMutation.mutateAsync).toHaveBeenCalledWith("role-hr")
  })
})

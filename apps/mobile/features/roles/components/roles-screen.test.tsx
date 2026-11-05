import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { RoleSummaryResponse } from "../types"
import { RolesScreen } from "./roles-screen"

const mockUseRolesScreen = vi.fn()

vi.mock("expo-router", () => ({
  router: {
    back: vi.fn(),
    push: vi.fn(),
    canGoBack: vi.fn().mockReturnValue(true),
    replace: vi.fn(),
  },
}))

vi.mock("../hooks/use-roles-screen", () => ({
  useRolesScreen: (props: unknown) => mockUseRolesScreen(props),
}))

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
}

type TestElement = React.ReactElement<TestProps>

const mockRoles: RoleSummaryResponse[] = [
  {
    id: "role-1",
    name: "Super Admin",
    locked: true,
    memberCount: 1,
  },
]

describe("RolesScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseRolesScreen.mockReturnValue({
      roles: mockRoles,
      isLoading: false,
      isFetching: false,
      refetch: vi.fn(),
      search: "",
      setSearch: vi.fn(),
      searchOpen: false,
      setSearchOpen: vi.fn(),
      handleCloseSearch: vi.fn(),
      selectedRole: null,
      createOpen: false,
      setCreateOpen: vi.fn(),
      editOpen: false,
      setEditOpen: vi.fn(),
      actionSheetOpen: false,
      setActionSheetOpen: vi.fn(),
      deleteAlertOpen: false,
      setDeleteAlertOpen: vi.fn(),
      canEditRoles: true,
      handleCreatePress: vi.fn(),
      handleRolePress: vi.fn(),
      handleRoleActionsPress: vi.fn(),
      handleEditPress: vi.fn(),
      handleDeletePress: vi.fn(),
      handleCreateRole: vi.fn(),
      handleEditRole: vi.fn(),
      handleDeleteRole: vi.fn(),
      isSubmitting: false,
    })
  })

  it("renders screen layout with testID", () => {
    const element = RolesScreen() as TestElement
    expect(element.props.testID).toBe("roles-screen")
  })
})

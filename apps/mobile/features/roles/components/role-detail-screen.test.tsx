import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { RoleSummaryResponse } from "../types"
import { RoleDetailScreen } from "./role-detail-screen"

const mockUseRoleDetail = vi.fn()

vi.mock("../hooks/use-role-detail", () => ({
  useRoleDetail: (props: unknown) => mockUseRoleDetail(props),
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

const mockRole: RoleSummaryResponse = {
  id: "role-1",
  name: "Custom Role",
  locked: false,
  memberCount: 2,
}

describe("RoleDetailScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseRoleDetail.mockReturnValue({
      role: mockRole,
      isLoading: false,
      currentRules: {},
      changedCells: [],
      isDirty: false,
      canEditRoles: true,
      reviewOpen: false,
      setReviewOpen: vi.fn(),
      editOpen: false,
      setEditOpen: vi.fn(),
      actionSheetOpen: false,
      setActionSheetOpen: vi.fn(),
      deleteAlertOpen: false,
      setDeleteAlertOpen: vi.fn(),
      toggleAction: vi.fn(),
      discardChanges: vi.fn(),
      applyChanges: vi.fn(),
      handleEditRole: vi.fn(),
      handleDeleteRole: vi.fn(),
      handleBackPress: vi.fn(),
      handleEditPress: vi.fn(),
      handleDeletePress: vi.fn(),
      isApplying: false,
      isSubmitting: false,
    })
  })

  it("renders screen layout with testID", () => {
    const element = RoleDetailScreen({ roleId: "role-1" }) as TestElement
    expect(element.props.testID).toBe("role-detail-screen")
  })
})

import { router } from "expo-router"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { DepartmentSummaryResponse } from "../types"
import { DepartmentsScreen } from "./departments-screen"

const mockUseDepartmentsQuery = vi.fn()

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
    }
  }
}

vi.mock("expo-router", () => ({
  router: {
    back: vi.fn(),
    push: vi.fn(),
  },
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
  usePermissions: () => ({
    hasPermission: () => true,
    isLoading: false,
  }),
}))

vi.mock("../api/department-queries", () => ({
  useDepartmentsQuery: (filters: unknown) => mockUseDepartmentsQuery(filters),
  useAddDepartmentMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUpdateDepartmentMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useArchiveDepartmentMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUnarchiveDepartmentMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  data?: unknown[]
  variant?: string
  background?: string
  resource?: string
  action?: string
}

type TestElement = React.ReactElement<TestProps>

describe("DepartmentsScreen", () => {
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

  it("renders transparent Header without header create button", () => {
    const screen = DepartmentsScreen({}) as TestElement
    expect(screen.props.testID).toBe("departments-screen")

    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const header = children[0]!

    expect(header.props.background).toBe("none")

    const headerChildren = React.Children.toArray(
      header.props.children
    ) as TestElement[]
    const backBtn = headerChildren[0]!
    expect(backBtn.props.testID).toBe("departments-back-button")

    backBtn.props.onPress?.()
    expect(router.back).toHaveBeenCalled()

    const actions = headerChildren.find(
      (c) => c.props.testID !== "departments-back-button" && c.props.children
    )
    const actionItems = React.Children.toArray(
      actions?.props.children
    ) as TestElement[]
    expect(
      actionItems.some((a) => a.props.testID === "departments-create-action")
    ).toBe(false)
  })

  it("renders Archived filter chip", () => {
    const screen = DepartmentsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const filterRow = children[1]!
    const filterChips = React.Children.toArray(
      filterRow.props.children
    ) as TestElement[]
    const archivedChip = filterChips.find(
      (c) => c.props?.testID === "departments-filter-archived"
    )
    expect(archivedChip).toBeDefined()
  })

  it("renders FloatingActionButton for create when permission granted", () => {
    const handleCreate = vi.fn()
    const screen = DepartmentsScreen({
      onCreatePress: handleCreate,
    }) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const hasPermission = children.find(
      (c) => c.props?.resource === "departments" && c.props?.action === "create"
    )
    expect(hasPermission).toBeDefined()
    const fab = hasPermission?.props?.children as TestElement
    expect(fab?.props?.testID).toBe("departments-create-fab")
    fab?.props?.onPress?.()
    expect(handleCreate).toHaveBeenCalledTimes(1)
  })

  it("shows loading skeletons when isLoading is true", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [],
      isLoading: true,
      isFetching: true,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const loadingView = children.find(
      (c) => c.props?.testID === "departments-loading-skeletons"
    )
    expect(loadingView).toBeDefined()
  })

  it("shows empty state when data is empty and not loading", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const emptyView = children.find(
      (c) => c.props?.testID === "departments-empty-state"
    )
    expect(emptyView).toBeDefined()
  })

  it("renders departments list when items exist", () => {
    const mockDept: DepartmentSummaryResponse = {
      id: "dept-1",
      name: "Engineering",
      code: "ENG",
      slug: "engineering",
      description: "Software engineering team",
      leadId: null,
      lead: null,
      memberCount: 12,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }

    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const listView = children.find(
      (c) => c.props?.testID === "departments-list"
    )
    expect(listView).toBeDefined()
    expect(listView?.props?.data?.length).toBe(1)
  })

  it("renders card with title, 3-dot action button, code, count badge, and no description", () => {
    const mockDept: DepartmentSummaryResponse = {
      id: "dept-1",
      name: "Engineering",
      code: "ENG",
      slug: "engineering",
      description: "Software engineering team",
      leadId: null,
      lead: null,
      memberCount: 12,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }

    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const listView = children.find(
      (c) => c.props?.testID === "departments-list"
    ) as TestElement & {
      props: {
        renderItem: (info: { item: DepartmentSummaryResponse }) => TestElement
      }
    }

    const card = listView.props.renderItem({ item: mockDept })
    const cardChildren = React.Children.toArray(
      card.props.children
    ) as TestElement[]

    // Row 1 should have title and 3-dot actions button
    const row1 = cardChildren[0]!
    const row1Children = React.Children.toArray(
      row1.props.children
    ) as TestElement[]
    const actionsBtn = row1Children.find(
      (c) => c.props?.testID === "department-actions-dept-1"
    )
    expect(actionsBtn).toBeDefined()

    // Row 2 should have code and member badge
    const row2 = cardChildren[1]!
    expect(row2).toBeDefined()

    // Description shouldn't be present as a child of the card
    expect(cardChildren.length).toBe(2)
  })

  it("renders restore button instead of 3-dot button when department is archived", () => {
    const mockArchivedDept: DepartmentSummaryResponse = {
      id: "dept-archived",
      name: "Old Team",
      code: "OLD",
      slug: "old-team",
      description: "Archived team",
      leadId: null,
      lead: null,
      memberCount: 0,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: "2026-02-01T00:00:00.000Z",
      remark: "Closed",
    }

    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockArchivedDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const listView = children.find(
      (c) => c.props?.testID === "departments-list"
    ) as TestElement & {
      props: {
        renderItem: (info: { item: DepartmentSummaryResponse }) => TestElement
      }
    }

    const card = listView.props.renderItem({ item: mockArchivedDept })
    const cardChildren = React.Children.toArray(
      card.props.children
    ) as TestElement[]

    const row1 = cardChildren[0]!
    const row1Children = React.Children.toArray(
      row1.props.children
    ) as TestElement[]
    const restoreBtn = row1Children.find(
      (c) => c.props?.testID === "department-restore-dept-archived"
    )
    const actionsBtn = row1Children.find(
      (c) => c.props?.testID === "department-actions-dept-archived"
    )

    expect(restoreBtn).toBeDefined()
    expect(actionsBtn).toBeUndefined()
  })

  it("navigates to /departments/[slug] when department card is pressed and user has designations.view", () => {
    const mockDept: DepartmentSummaryResponse = {
      id: "dept-1",
      name: "Engineering",
      code: "ENG",
      slug: "engineering",
      description: "Software engineering team",
      leadId: null,
      lead: null,
      memberCount: 12,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }

    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const listView = children.find(
      (c) => c.props?.testID === "departments-list"
    ) as TestElement & {
      props: {
        renderItem: (info: { item: DepartmentSummaryResponse }) => TestElement
      }
    }

    const card = listView.props.renderItem({ item: mockDept })
    card.props.onPress?.()

    expect(router.push).toHaveBeenCalledWith("/departments/engineering")
  })
})

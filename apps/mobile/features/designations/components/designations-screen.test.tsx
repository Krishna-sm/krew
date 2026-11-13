import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { router } from "expo-router"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DesignationsScreen } from "./designations-screen"

const mockUseDesignationsQuery = vi.fn()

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

let mockDepartmentData: { id: string; name: string } | null = {
  id: "dept-1",
  name: "Engineering",
}
let mockDepartmentLoading = false
let mockDepartmentError = false

vi.mock("@/features/departments", () => ({
  FilterChip: (props: TestProps) => React.createElement("FilterChip", props),
  FloatingActionButton: (props: TestProps) =>
    React.createElement("FloatingActionButton", props),
  useDepartmentBySlugQuery: () => ({
    data: mockDepartmentData,
    isLoading: mockDepartmentLoading,
    isError: mockDepartmentError,
  }),
}))

vi.mock("../api/designation-queries", () => ({
  useDesignationsQuery: (filters: unknown, enabled?: boolean) =>
    mockUseDesignationsQuery(filters, enabled),
  useAddDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUpdateDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useArchiveDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUnarchiveDesignationMutation: () => ({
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
  renderItem?: (info: {
    item: DesignationSummaryResponse
  }) => React.ReactElement<TestProps>
}

type TestElement = React.ReactElement<TestProps>

describe("DesignationsScreen", () => {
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

  it("renders transparent Header with back button", () => {
    const screen = DesignationsScreen({}) as TestElement
    expect(screen.props.testID).toBe("designations-screen")

    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const header = children[0]!
    expect(header.props.background).toBe("none")

    const headerChildren = React.Children.toArray(
      header.props.children
    ) as TestElement[]
    const backBtn = headerChildren[0]!
    expect(backBtn.props.testID).toBe("designations-back-button")

    backBtn.props.onPress?.()
    expect(router.back).toHaveBeenCalled()
  })

  it("renders the search above the Archived filter chip", () => {
    const screen = DesignationsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    expect(children[1]!.props.children).toMatchObject({
      props: { testID: "designations-search" },
    })
    const filterRow = children[2]!
    const filterChips = React.Children.toArray(
      filterRow.props.children
    ) as TestElement[]
    const archivedChip = filterChips.find(
      (c) => c.props?.testID === "designations-filter-archived"
    )
    expect(archivedChip).toBeDefined()
  })

  it("renders FloatingActionButton for create when permission granted", () => {
    const handleCreate = vi.fn()
    const screen = DesignationsScreen({
      onCreatePress: handleCreate,
    }) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const hasPermission = children.find(
      (c) =>
        c.props?.resource === "designations" && c.props?.action === "create"
    )
    expect(hasPermission).toBeDefined()
  })

  it("shows loading skeletons when isLoading is true", () => {
    mockUseDesignationsQuery.mockReturnValue({
      data: [],
      isLoading: true,
      isFetching: true,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DesignationsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const loadingView = children.find(
      (c) => c.props?.testID === "designations-loading-skeletons"
    )
    expect(loadingView).toBeDefined()
  })

  it("renders error state when designations query fails", () => {
    mockUseDesignationsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      error: new Error("Failed to load designations"),
      refetch: vi.fn(),
    })

    const screen = DesignationsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const errorView = children.find(
      (c) => c.props?.testID === "designations-error-state"
    )
    expect(errorView).toBeDefined()
  })

  it("shows empty state when data is empty and not loading", () => {
    mockUseDesignationsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DesignationsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const emptyView = children.find(
      (c) => c.props?.testID === "designations-empty-state"
    )
    expect(emptyView).toBeDefined()
  })

  it("renders designations list when items exist", () => {
    const mockDesig: DesignationSummaryResponse = {
      id: "desig-1",
      name: "Senior Software Engineer",
      description: "Architecture lead",
      departmentId: null,
      headcount: 5,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }

    mockUseDesignationsQuery.mockReturnValue({
      data: [mockDesig],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DesignationsScreen({}) as TestElement
    const children = React.Children.toArray(
      screen.props.children
    ) as TestElement[]
    const listView = children.find(
      (c) => c.props?.testID === "designations-list"
    )
    expect(listView).toBeDefined()
    expect(listView?.props?.data?.length).toBe(1)

    const renderItem = listView?.props?.renderItem
    expect(renderItem).toBeDefined()
    const renderedCard = renderItem!({ item: mockDesig })
    expect(renderedCard.props.testID).toBe("designation-item-desig-1")

    const cardChildren = React.Children.toArray(
      renderedCard.props.children
    ) as TestElement[]
    const topRow = cardChildren[0]!
    const topRowChildren = React.Children.toArray(
      topRow.props.children
    ) as TestElement[]
    const actionMenu = topRowChildren[1]!
    expect(actionMenu.props.testID).toBe("designation-actions-desig-1")
  })

  it("renders EmptyState and hides designations screen when department slug is not found", () => {
    mockDepartmentData = null
    mockDepartmentError = true

    const screen = DesignationsScreen({
      departmentSlug: "non-existent",
    }) as TestElement
    expect(screen.props.testID).toBe("department-not-found-state")
  })

  it("renders loading state when department is loading", () => {
    mockDepartmentLoading = true

    const screen = DesignationsScreen({
      departmentSlug: "engineering",
    }) as TestElement
    expect(screen.props.testID).toBe("department-loading-state")
  })
})

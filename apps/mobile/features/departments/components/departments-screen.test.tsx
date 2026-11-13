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
      useSyncExternalStore: () => 0,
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
  onPress?: (department?: DepartmentSummaryResponse) => void
  data?: unknown[]
  variant?: string
  background?: string
  resource?: string
  action?: string
  badge?: boolean | number | string
  items?: unknown[]
  open?: boolean
  department?: DepartmentSummaryResponse
}

type TestElement = React.ReactElement<TestProps>

function findByTestId(element: unknown, testID: string): TestElement | null {
  if (!React.isValidElement(element)) return null
  const el = element as TestElement
  if (el.props?.testID === testID) return el
  const children = React.Children.toArray(el.props?.children)
  for (const child of children) {
    const found = findByTestId(child, testID)
    if (found) return found
  }
  return null
}

const mockDept: DepartmentSummaryResponse = {
  id: "dept-1",
  name: "Engineering",
  code: "ENG",
  slug: "engineering",
  description: "Software engineering team",
  leadId: "user-1",
  lead: { id: "user-1", name: "Alice", email: "alice@krew.dev", image: null },
  memberCount: 12,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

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

    const backBtn = findByTestId(screen, "departments-back-button")
    expect(backBtn).not.toBeNull()
    backBtn?.props?.onPress?.()
    expect(router.back).toHaveBeenCalled()

    const createAction = findByTestId(screen, "departments-create-action")
    expect(createAction).toBeNull()
  })

  it("renders filter toggle in header when departments exist", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const filterToggle = findByTestId(screen, "departments-filter-toggle")
    expect(filterToggle).not.toBeNull()
    expect(filterToggle?.props.badge).toBe(false)
  })

  it("indicates active filter badge dot when status is archived", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockArchivedDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    if (internals) {
      internals.H = {
        useRef: <T,>(val: T) => ({ current: val }),
        useState: (init: unknown) => {
          if (init === "active") return ["archived", vi.fn()]
          return [init, vi.fn()]
        },
        useEffect: () => {},
        useCallback: <T,>(fn: T) => fn,
        useMemo: <T,>(fn: () => T) => fn(),
        useContext: () => null,
        useSyncExternalStore: () => 0,
      }
    }

    const screen = DepartmentsScreen({}) as TestElement
    const filterToggle = findByTestId(screen, "departments-filter-toggle")
    expect(filterToggle).not.toBeNull()
    expect(filterToggle?.props.badge).toBe(true)

    const appliedChips = findByTestId(screen, "applied-filter-chips")
    expect(appliedChips).not.toBeNull()
  })

  it("hides search and filter header actions when error is present", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      error: new Error("Network error"),
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    expect(findByTestId(screen, "departments-error-state")).not.toBeNull()
    expect(findByTestId(screen, "departments-filter-toggle")).toBeNull()
    expect(findByTestId(screen, "departments-search-toggle")).toBeNull()
  })

  it("hides search and filter header actions when list has 0 records and no filters", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    expect(findByTestId(screen, "departments-empty-state")).not.toBeNull()
    expect(findByTestId(screen, "departments-filter-toggle")).toBeNull()
    expect(findByTestId(screen, "departments-search-toggle")).toBeNull()
  })

  it("renders FloatingActionButton for create when permission granted", () => {
    const handleCreate = vi.fn()
    const screen = DepartmentsScreen({
      onCreatePress: handleCreate,
    }) as TestElement

    const fab = findByTestId(screen, "departments-create-fab")
    expect(fab).not.toBeNull()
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
    expect(findByTestId(screen, "departments-loading-skeletons")).not.toBeNull()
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
    expect(findByTestId(screen, "departments-empty-state")).not.toBeNull()
  })

  it("renders departments list when items exist", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const listView = findByTestId(screen, "departments-list")
    expect(listView).not.toBeNull()
    expect(listView?.props?.data?.length).toBe(1)
  })

  it("renders DepartmentCard via renderItem", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const listView = findByTestId(screen, "departments-list") as TestElement & {
      props: {
        renderItem: (info: { item: DepartmentSummaryResponse }) => TestElement
      }
    }

    const card = listView.props.renderItem({ item: mockDept })
    expect(card).toBeDefined()
    expect(card.props.department).toEqual(mockDept)
  })

  it("navigates to /departments/[slug] when department card is pressed and user has designations.view", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const screen = DepartmentsScreen({}) as TestElement
    const listView = findByTestId(screen, "departments-list") as TestElement & {
      props: {
        renderItem: (info: { item: DepartmentSummaryResponse }) => TestElement
      }
    }

    const card = listView.props.renderItem({ item: mockDept })
    card.props.onPress?.(mockDept)

    expect(router.push).toHaveBeenCalledWith("/departments/engineering")
  })

  it("calls custom onDepartmentPress when provided", () => {
    mockUseDepartmentsQuery.mockReturnValue({
      data: [mockDept],
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const onDepartmentPress = vi.fn()
    const screen = DepartmentsScreen({ onDepartmentPress }) as TestElement
    const listView = findByTestId(screen, "departments-list") as TestElement & {
      props: {
        renderItem: (info: { item: DepartmentSummaryResponse }) => TestElement
      }
    }

    const card = listView.props.renderItem({ item: mockDept })
    card.props.onPress?.(mockDept)

    expect(onDepartmentPress).toHaveBeenCalledWith(mockDept)
    expect(router.push).not.toHaveBeenCalled()
  })
})

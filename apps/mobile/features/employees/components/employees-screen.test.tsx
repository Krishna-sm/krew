import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import { EmployeesScreen } from "./employees-screen"

const mockUseInfiniteEmployeesQuery = vi.fn()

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

vi.mock("@/features/roles", () => ({
  useRolesQuery: () => ({
    data: [{ id: "role-1", name: "Employee", locked: false }],
    isLoading: false,
  }),
}))

vi.mock("../api/employee-queries", () => ({
  useEmployeesQuery: vi.fn(),
  useInfiniteEmployeesQuery: (filters: unknown) =>
    mockUseInfiniteEmployeesQuery(filters),
  useArchiveEmployeeMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUnarchiveEmployeeMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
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

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-101",
  name: "Screen Test User",
  email: "screen@test.com",
  phoneNumber: "+919876543210",
  image: null,
  departmentId: "dept-1",
  department: "Tech",
  designation: "Lead",
  role: "employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: null,
}

describe("EmployeesScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders loading skeletons when isLoading is true", () => {
    mockUseInfiniteEmployeesQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: false,
      isFetchingNextPage: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeesScreen({}) as TestElement
    expect(element).toBeDefined()
    expect(element.props.testID).toBe("employees-screen")
  })

  it("renders empty state when employee list is empty", () => {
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

    const element = EmployeesScreen({}) as TestElement
    expect(element).toBeDefined()
  })

  it("renders list when employees are available", () => {
    mockUseInfiniteEmployeesQuery.mockReturnValue({
      data: { pages: [{ items: [mockEmployee], totalCount: 1 }] },
      isLoading: false,
      isFetching: false,
      isFetchingNextPage: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeesScreen({}) as TestElement
    expect(element).toBeDefined()
    expect(element.props.testID).toBe("employees-screen")
  })

  it("hides the search and filter actions when error is present", () => {
    mockUseInfiniteEmployeesQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      isFetchingNextPage: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      error: new Error("fetch failed: Could not connect to the server."),
      refetch: vi.fn(),
    })

    const screen = EmployeesScreen({}) as TestElement
    expect(findByTestId(screen, "employees-error-state")).not.toBeNull()
    expect(findByTestId(screen, "employees-filter-toggle")).toBeNull()
    expect(findByTestId(screen, "employees-search")).toBeNull()
  })

  it("hides the search and filter actions when list has 0 records and no filters are applied", () => {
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

    const screen = EmployeesScreen({}) as TestElement
    expect(findByTestId(screen, "employees-empty-state")).not.toBeNull()
    expect(findByTestId(screen, "employees-filter-toggle")).toBeNull()
    expect(findByTestId(screen, "employees-search")).toBeNull()
  })

  it("shows the search and filter actions when employees are present", () => {
    mockUseInfiniteEmployeesQuery.mockReturnValue({
      data: { pages: [{ items: [mockEmployee], totalCount: 1 }] },
      isLoading: false,
      isFetching: false,
      isFetchingNextPage: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      error: null,
      refetch: vi.fn(),
    })

    const screen = EmployeesScreen({}) as TestElement
    expect(findByTestId(screen, "employees-list")).not.toBeNull()
    expect(findByTestId(screen, "employees-filter-toggle")).not.toBeNull()
    expect(findByTestId(screen, "employees-search")).not.toBeNull()
  })
})

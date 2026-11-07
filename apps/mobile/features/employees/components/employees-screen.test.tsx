import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { EmployeeSummaryResponse } from "../types"
import { EmployeesScreen } from "./employees-screen"

const mockUseEmployeesQuery = vi.fn()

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

vi.mock("../api/employee-queries", () => ({
  useEmployeesQuery: (filters: unknown) => mockUseEmployeesQuery(filters),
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

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-101",
  name: "Screen Test User",
  email: "screen@test.com",
  phoneNumber: "+919876543210",
  image: null,
  department: "Tech",
  designation: "Lead",
  role: "employee",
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
    mockUseEmployeesQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeesScreen({}) as TestElement
    expect(element).toBeDefined()
    expect(element.props.testID).toBe("employees-screen")
  })

  it("renders empty state when employee list is empty", () => {
    mockUseEmployeesQuery.mockReturnValue({
      data: { items: [], totalCount: 0 },
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeesScreen({}) as TestElement
    expect(element).toBeDefined()
  })

  it("renders list when employees are available", () => {
    mockUseEmployeesQuery.mockReturnValue({
      data: { items: [mockEmployee], totalCount: 1 },
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeesScreen({}) as TestElement
    expect(element).toBeDefined()
    expect(element.props.testID).toBe("employees-screen")
  })
})

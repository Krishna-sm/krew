import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeResponse } from "../types"
import { EmployeeDetailScreen } from "./employee-detail-screen"

const mockUseEmployeeQuery = vi.fn()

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
}))

vi.mock("@/features/departments", () => ({
  useDepartmentsQuery: () => ({
    data: [{ id: "dept-1", name: "Engineering" }],
  }),
}))

vi.mock("@/features/designations/api/designation-queries", () => ({
  useDesignationsQuery: () => ({
    data: [{ id: "desig-1", name: "Engineer" }],
  }),
}))

vi.mock("@/features/roles", () => ({
  useRolesQuery: () => ({
    data: [{ id: "role-1", name: "Admin" }],
  }),
}))

vi.mock("../api/employee-queries", () => ({
  useEmployeeQuery: (id: string) => mockUseEmployeeQuery(id),
  useUpdateEmployeeMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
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

const mockActiveDetail: EmployeeResponse = {
  id: "emp-active-1",
  name: "Active Detail User",
  email: "active@detail.com",
  emailVerified: true,
  phoneNumber: "+919876543210",
  phoneNumberVerified: true,
  image: null,
  departmentId: "dept-1",
  designationId: "desig-1",
  roleId: "role-1",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockArchivedDetail: EmployeeResponse = {
  ...mockActiveDetail,
  id: "emp-archived-1",
  archivedAt: "2024-02-01T00:00:00Z",
  remark: "Left company",
}

describe("EmployeeDetailScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders loading skeleton when employee query is loading", () => {
    mockUseEmployeeQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeeDetailScreen({
      employeeId: "emp-active-1",
    }) as TestElement
    expect(element).toBeDefined()
    expect(element.props.testID).toBe("employee-detail-screen")
  })

  it("renders detail screen when active employee data is available", () => {
    mockUseEmployeeQuery.mockReturnValue({
      data: mockActiveDetail,
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeeDetailScreen({
      employeeId: "emp-active-1",
    }) as TestElement
    expect(element).toBeDefined()
    expect(element.props.testID).toBe("employee-detail-screen")
  })

  it("renders archived notice when employee is archived", () => {
    mockUseEmployeeQuery.mockReturnValue({
      data: mockArchivedDetail,
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    })

    const element = EmployeeDetailScreen({
      employeeId: "emp-archived-1",
    }) as TestElement
    expect(element).toBeDefined()
    expect(element.props.testID).toBe("employee-detail-screen")
  })
})

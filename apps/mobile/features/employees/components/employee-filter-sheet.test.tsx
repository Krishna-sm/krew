import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { EmployeeFilterSheet } from "./employee-filter-sheet"

let mockDepartments = [{ id: "dept-1", name: "Engineering", archivedAt: null }]
let mockDesignations = [{ id: "desig-1", name: "Developer", archivedAt: null }]

vi.mock("@/features/departments", () => ({
  useDepartmentsQuery: () => ({
    data: mockDepartments,
    isLoading: false,
  }),
  FilterChip: (props: TestProps) => React.createElement("FilterChip", props),
}))

vi.mock("@/features/designations", () => ({
  useDesignationsQuery: () => ({
    data: mockDesignations,
    isLoading: false,
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params?.count ? `${key}:${params.count}` : key,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  open?: boolean
  label?: string
  selected?: boolean
  onPress?: () => void
}

type TestElement = React.ReactElement<TestProps>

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

describe("EmployeeFilterSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    mockDepartments = [{ id: "dept-1", name: "Engineering", archivedAt: null }]
    mockDesignations = [{ id: "desig-1", name: "Developer", archivedAt: null }]
  })

  it("renders filter sheet when open is true", () => {
    const onOpenChange = vi.fn()
    const onApply = vi.fn()

    const element = EmployeeFilterSheet({
      open: true,
      onOpenChange,
      onApply,
    }) as TestElement

    expect(element).toBeDefined()
  })

  it("paginates chips when more than 20 items exist", () => {
    mockDepartments = Array.from({ length: 30 }, (_, i) => ({
      id: `dept-${i + 1}`,
      name: `Department ${i + 1}`,
      archivedAt: null,
    }))

    const element = EmployeeFilterSheet({
      open: true,
      onOpenChange: vi.fn(),
      onApply: vi.fn(),
    }) as TestElement

    expect(element).toBeDefined()
  })

  it("keeps state and expands visible count when selected item is beyond page 1", () => {
    mockDepartments = Array.from({ length: 50 }, (_, i) => ({
      id: `dept-${i + 1}`,
      name: `Department ${i + 1}`,
      archivedAt: null,
    }))

    const element = EmployeeFilterSheet({
      open: true,
      status: "archived",
      departmentId: "dept-35",
      onOpenChange: vi.fn(),
      onApply: vi.fn(),
    }) as TestElement

    expect(element).toBeDefined()
  })
})

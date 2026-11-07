import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { EmployeeSummaryResponse } from "../types"
import { EditEmployeeSheet } from "./edit-employee-sheet"

const mockUpdateMutateAsync = vi.fn()

vi.mock("../api/employee-queries", () => ({
  useUpdateEmployeeMutation: () => ({
    mutateAsync: mockUpdateMutateAsync,
    isPending: false,
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("@krew/ui-native/components/toast", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  open?: boolean
}

type TestElement = React.ReactElement<TestProps>

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-101",
  name: "John Doe",
  email: "john@example.com",
  phoneNumber: "+919876543210",
  image: null,
  department: "Engineering",
  designation: "Developer",
  role: "employee",
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: null,
}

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

describe("EditEmployeeSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if employee is null", () => {
    const element = EditEmployeeSheet({
      open: true,
      onOpenChange: vi.fn(),
      employee: null,
    })
    expect(element).toBeNull()
  })

  it("renders bottom sheet when employee is provided", () => {
    const element = EditEmployeeSheet({
      open: true,
      onOpenChange: vi.fn(),
      employee: mockEmployee,
    }) as TestElement

    expect(element).toBeDefined()
    expect(element.props.open).toBe(true)
  })
})

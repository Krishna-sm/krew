import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import { ArchiveEmployeeSheet } from "./archive-employee-sheet"

const mockArchiveMutateAsync = vi.fn()
let mockSessionUserId: string | null = "admin-123"

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({
      data: {
        user: {
          id: mockSessionUserId,
        },
      },
    }),
  },
}))

vi.mock("../api/employee-queries", () => ({
  useArchiveEmployeeMutation: () => ({
    mutateAsync: mockArchiveMutateAsync,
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
  id: "emp-999",
  name: "Jane Smith",
  email: "jane@example.com",
  phoneNumber: "+919876543211",
  image: null,
  departmentId: "dept-1",
  department: "Design",
  designation: "Product Designer",
  role: "employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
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

describe("ArchiveEmployeeSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSessionUserId = "admin-123"
    withHooks()
  })

  it("returns null if employee is null", () => {
    const element = ArchiveEmployeeSheet({
      open: true,
      onOpenChange: vi.fn(),
      employee: null,
    })
    expect(element).toBeNull()
  })

  it("renders self-archive warning alert if employee matches current session user", () => {
    mockSessionUserId = "emp-999"
    const handleOpenChange = vi.fn()
    const element = ArchiveEmployeeSheet({
      open: true,
      onOpenChange: handleOpenChange,
      employee: mockEmployee,
    }) as TestElement

    expect(element.props.testID).toBe("archive-employee-self-alert")
  })

  it("renders bottom sheet when employee is not current session user", () => {
    mockSessionUserId = "admin-other"
    const handleOpenChange = vi.fn()
    const element = ArchiveEmployeeSheet({
      open: true,
      onOpenChange: handleOpenChange,
      employee: mockEmployee,
    }) as TestElement

    expect(element).toBeDefined()
    expect(element.props.open).toBe(true)
  })
})

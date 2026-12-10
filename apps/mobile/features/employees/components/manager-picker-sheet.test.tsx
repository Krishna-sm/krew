import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import {
  ManagerPickerField,
  ManagerPickerSheet,
  useReportingManagerCandidates,
} from "./manager-picker-sheet"

const mockEmployees: EmployeeSummaryResponse[] = [
  {
    id: "emp-leaf",
    name: "Aarav Leaf",
    email: "aarav@krew.test",
    phoneNumber: "+919876543001",
    image: null,
    department: "Engineering",
    designation: "Engineer",
    role: "employee",
    managerId: "emp-root",
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    status: "active",
    createdAt: "2026-01-01T00:00:00Z",
    archivedAt: null,
  },
  {
    id: "emp-root",
    name: "Super Admin",
    email: "super@krew.test",
    phoneNumber: "+919988776655",
    image: null,
    department: null,
    designation: null,
    role: "super_admin",
    managerId: null,
    directReportCount: 1,
    isActiveManager: true,
    isRootAccount: true,
    status: "active",
    createdAt: "2026-01-01T00:00:00Z",
    archivedAt: null,
  },
]

vi.mock("../api/employee-queries", () => ({
  useEmployeesQuery: () => ({
    data: {
      items: mockEmployees,
      totalCount: 2,
      page: 1,
      pageSize: 100,
      totalPages: 1,
    },
    isLoading: false,
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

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

describe("useReportingManagerCandidates", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("includes all active employees without role filtering and defaults to the root account", () => {
    const result = useReportingManagerCandidates()
    expect(result.candidates.map((e) => e.id)).toEqual(["emp-leaf", "emp-root"])
    expect(result.defaultManagerId).toBe("emp-root")
  })

  it("excludes only the edited employee when excludeEmployeeId is provided", () => {
    const result = useReportingManagerCandidates("emp-leaf")
    expect(result.candidates.map((e) => e.id)).toEqual(["emp-root"])
    expect(result.defaultManagerId).toBe("emp-root")
  })
})

describe("ManagerPickerField & ManagerPickerSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders trigger and picker sheet elements", () => {
    const field = ManagerPickerField({
      selectedManager: mockEmployees[1],
      onOpenPicker: vi.fn(),
      testID: "manager-trigger",
    })
    expect(field).toBeDefined()

    const sheet = ManagerPickerSheet({
      open: true,
      onOpenChange: vi.fn(),
      candidates: mockEmployees,
      selectedManagerId: "emp-root",
      onSelect: vi.fn(),
      testIDPrefix: "create-employee",
    })
    expect(sheet).toBeDefined()
  })
})

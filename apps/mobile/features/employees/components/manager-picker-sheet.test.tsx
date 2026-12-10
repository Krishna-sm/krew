import { SUPER_ADMIN_MANAGER_VALUE } from "@krew/contracts-employee"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import {
  ManagerPickerField,
  ManagerPickerSheet,
  useReportingManagerCandidates,
  VIRTUAL_SUPER_ADMIN_OPTION,
} from "./manager-picker-sheet"

const mockEmployees: EmployeeSummaryResponse[] = [
  {
    id: "emp-leaf",
    name: "Aarav Leaf",
    email: "aarav@krew.test",
    phoneNumber: "+919876543001",
    image: null,
    departmentId: "dept-eng",
    department: "Engineering",
    designation: "Engineer",
    role: "employee",
    managerId: null,
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    status: "active",
    createdAt: "2026-01-01T00:00:00Z",
    archivedAt: null,
  },
  {
    id: "emp-hr",
    name: "Neha HR",
    email: "neha@krew.test",
    phoneNumber: "+919876543002",
    image: null,
    departmentId: "dept-hr",
    department: "HR",
    designation: "HR Lead",
    role: "manager",
    managerId: null,
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    status: "active",
    createdAt: "2026-01-01T00:00:00Z",
    archivedAt: null,
  },
  {
    id: "emp-root",
    name: "Super Admin DB Row",
    email: "super@krew.test",
    phoneNumber: "+919988776655",
    image: null,
    departmentId: null,
    department: null,
    designation: null,
    role: "super_admin",
    managerId: null,
    directReportCount: 0,
    isActiveManager: false,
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
      totalCount: 3,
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

  it("returns no candidates before department selection, then prepends constant Super Admin to department employees", () => {
    const withoutDept = useReportingManagerCandidates()
    expect(withoutDept.candidates).toEqual([])

    const withEng = useReportingManagerCandidates({ departmentId: "dept-eng" })
    expect(withEng.candidates.map((e) => e.value)).toEqual([
      SUPER_ADMIN_MANAGER_VALUE,
      "emp-leaf",
    ])
    expect(withEng.candidates[0]?.managerId).toBeNull()

    const withHr = useReportingManagerCandidates({ departmentId: "dept-hr" })
    expect(withHr.candidates.map((e) => e.value)).toEqual([
      SUPER_ADMIN_MANAGER_VALUE,
      "emp-hr",
    ])

    // Empty department still has Super Admin constant as the at-least-one option
    const withEmptyDept = useReportingManagerCandidates({
      departmentId: "dept-empty",
    })
    expect(withEmptyDept.candidates.map((e) => e.value)).toEqual([
      SUPER_ADMIN_MANAGER_VALUE,
    ])
  })

  it("excludes only the edited employee when excludeEmployeeId is provided", () => {
    const result = useReportingManagerCandidates({
      departmentId: "dept-eng",
      excludeEmployeeId: "emp-leaf",
    })
    expect(result.candidates.map((e) => e.value)).toEqual([
      SUPER_ADMIN_MANAGER_VALUE,
    ])
  })
})

describe("ManagerPickerField & ManagerPickerSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders trigger and picker sheet elements with constant Super Admin", () => {
    const field = ManagerPickerField({
      selectedManager: VIRTUAL_SUPER_ADMIN_OPTION,
      departmentSelected: true,
      onOpenPicker: vi.fn(),
      testID: "manager-trigger",
    })
    expect(field).toBeDefined()

    const sheet = ManagerPickerSheet({
      open: true,
      onOpenChange: vi.fn(),
      candidates: [
        VIRTUAL_SUPER_ADMIN_OPTION,
        {
          value: "emp-leaf",
          managerId: "emp-leaf",
          name: "Aarav Leaf",
          designation: "Engineer",
          department: "Engineering",
          isConstantRoot: false,
        },
      ],
      selectedManagerId: null,
      onSelect: vi.fn(),
      testIDPrefix: "create-employee",
    })
    expect(sheet).toBeDefined()
  })
})

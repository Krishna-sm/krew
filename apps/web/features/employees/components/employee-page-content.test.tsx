import { GRANT_ALL, type MeResponse } from "@krew/contracts-access-control"
import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { employeeKeys } from "../api"
import { EmployeePageContent } from "./employee-page-content"

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

vi.mock("@/features/departments/api", () => ({
  useDepartmentsQuery: () => ({
    data: [{ id: "dept-1", name: "Engineering" }],
  }),
}))

vi.mock("@/features/designations/api", () => ({
  useDesignationsQuery: () => ({
    data: [{ id: "desig-1", name: "Engineer" }],
  }),
}))

vi.mock("@/features/roles/api", () => ({
  rolesQuery: () => ({
    queryKey: ["roles"],
    queryFn: () => [{ id: "role-1", name: "employee" }],
  }),
}))

vi.mock("@krew/ui/components/select", () => {
  const Select = ({
    children,
    placeholder,
    value,
    renderValue,
  }: {
    children?: React.ReactNode
    placeholder?: string
    value?: string
    renderValue?: (val: string | null) => React.ReactNode
  }) => {
    const rendered = renderValue ? renderValue(value ?? null) : value
    return (
      <div data-testid="select-root">
        <span>{rendered ?? placeholder}</span>
        <div>{children}</div>
      </div>
    )
  }
  Select.displayName = "Select"

  const SelectOption = ({
    children,
    value,
    label,
  }: {
    children?: React.ReactNode
    value: string
    label?: string
  }) => {
    return (
      <div data-value={value} data-label={label}>
        {children}
      </div>
    )
  }
  SelectOption.displayName = "SelectOption"

  return { Select, SelectOption }
})

describe("EmployeePageContent", () => {
  const baseMe: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Admin User",
    email: "admin@krew.test",
    phoneNumber: "+919876543210",
    designationId: null,
    role: "admin",
    manager: null,
    rules: {
      employees: {
        view: ["all"],
      },
    },
  }

  const mockEmployee: EmployeeSummaryResponse = {
    id: "00000000-0000-4000-8000-000000000099",
    name: "Aarav Sharma",
    email: "aarav@krew.test",
    phoneNumber: "+919876543999",
    image: null,
    departmentId: "00000000-0000-4000-8000-000000000010",
    department: "Engineering",
    designation: "Software Engineer",
    role: "employee",
    managerId: "00000000-0000-4000-8000-000000000001",
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    status: "active",
    createdAt: new Date().toISOString(),
    archivedAt: null,
  }

  const renderContent = (options?: {
    meData?: MeResponse
    employees?: EmployeeSummaryResponse[]
  }) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    queryClient.setQueryData(ME_QUERY_KEY, options?.meData ?? baseMe)
    queryClient.setQueryData(["roles"], [{ id: "role-1", name: "employee" }])

    queryClient.setQueryData(
      employeeKeys.list({
        search: undefined,
        status: "active",
        departmentId: undefined,
        designationId: undefined,
        roleId: undefined,
        page: 1,
        pageSize: DEFAULT_PAGE_SIZE,
      }),
      {
        items: options?.employees ?? [],
        totalCount: options?.employees?.length ?? 0,
        page: 1,
        pageSize: DEFAULT_PAGE_SIZE,
        totalPages: options?.employees?.length ? 1 : 0,
      }
    )

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EmployeePageContent />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("shows Access Denied when user lacks employees.view", () => {
    const html = renderContent({
      meData: {
        ...baseMe,
        rules: {},
      },
    })

    expect(html).toContain("Access Denied")
    expect(html).not.toContain("Employees")
  })

  it("renders employee directory without create button when user has employees.view only", () => {
    const html = renderContent({
      meData: {
        ...baseMe,
        rules: {
          employees: { view: ["all"] },
        },
      },
      employees: [mockEmployee],
    })

    expect(html).toContain("Employees")
    expect(html).toContain("Aarav Sharma")
    expect(html).toContain("aarav@krew.test")
    expect(html).toContain("+919876543999")
    expect(html).not.toContain('data-testid="create-employee-btn"')
  })

  it("shows Create button when user has employees.create", () => {
    const html = renderContent({
      meData: {
        ...baseMe,
        rules: {
          employees: {
            view: ["all"],
            create: ["all"],
          },
        },
      },
      employees: [mockEmployee],
    })

    expect(html).toContain('data-testid="create-employee-btn"')
    expect(html).toContain(">Create<")
    expect(html).toContain("Aarav Sharma")
  })

  it("shows Create button for super_admin with GRANT_ALL", () => {
    const html = renderContent({
      meData: {
        ...baseMe,
        role: "super_admin",
        rules: GRANT_ALL,
      },
      employees: [mockEmployee],
    })

    expect(html).toContain('data-testid="create-employee-btn"')
    expect(html).toContain(">Create<")
  })

  it("renders empty state when no employees match filters", () => {
    const html = renderContent({
      meData: baseMe,
      employees: [],
    })

    expect(html).toContain("No employees found")
    expect(html).toContain(
      "No employee records match your search criteria or filter."
    )
  })
})

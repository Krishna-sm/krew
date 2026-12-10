import { type MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { employeeKeys } from "../api"
import { CreateEmployeePageContent } from "./create-employee-page-content"
import { EditEmployeePageContent } from "./edit-employee-page-content"
import { EmployeeDetailPageContent } from "./employee-detail-page-content"

const mockDepartments = [
  { id: "dept-1", name: "Engineering", archivedAt: null },
]

const mockDesignations = [
  { id: "desig-1", name: "Engineer", departmentId: "dept-1", archivedAt: null },
]

const mockRoles = [
  { id: "role-admin", name: "admin", locked: false },
  { id: "role-employee", name: "employee", locked: false },
]

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  useParams: () => ({
    id: "emp-123",
  }),
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock("@/features/departments/api", () => ({
  useDepartmentsQuery: () => ({
    data: mockDepartments,
  }),
  useDepartmentDesignationsQuery: (departmentId?: string) => ({
    data: departmentId
      ? mockDesignations.filter((d) => d.departmentId === departmentId)
      : [],
  }),
}))

vi.mock("@/features/designations/api", () => ({
  useDesignationsQuery: () => ({
    data: mockDesignations,
  }),
}))

vi.mock("@/features/roles/api", () => ({
  rolesQuery: () => ({
    queryKey: ["roles"],
    queryFn: () => mockRoles,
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
    const rendered =
      (renderValue ? renderValue(value ?? null) : value) || placeholder
    return (
      <div data-testid="select-root">
        <span>{rendered}</span>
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

describe("CreateEmployeePageContent", () => {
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
        create: ["all"],
        edit: ["all"],
        view: ["all"],
      },
    },
  }

  const renderCreatePage = (meData?: MeResponse) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    if (meData) {
      queryClient.setQueryData(ME_QUERY_KEY, meData)
    }
    queryClient.setQueryData(["roles"], mockRoles)

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <CreateEmployeePageContent />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders Add Employee page with form fields", () => {
    const html = renderCreatePage(baseMe)
    expect(html).toContain("Add Employee")
    expect(html).toContain("Full Name")
    expect(html).toContain("Mobile Number")
    expect(html).toContain("Work Email")
    expect(html).toContain("Engineering")
    expect(html).toContain("Engineer")
    expect(html).toContain("Reporting Manager")
    expect(html).toContain("Select department first")
    expect(html).not.toContain("Super Admin")
  })

  it("shows Access Denied when user lacks employees.create", () => {
    const html = renderCreatePage({
      ...baseMe,
      rules: {},
    })
    expect(html).toContain("Access Denied")
    expect(html).not.toContain("Full Name")
  })
})

describe("EditEmployeePageContent", () => {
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
        create: ["all"],
        edit: ["all"],
        view: ["all"],
      },
    },
  }

  const mockEmployeeData = {
    id: "emp-123",
    name: "Existing Employee",
    email: "existing@krew.test",
    phoneNumber: "+919876543211",
    departmentId: "dept-1",
    designationId: "desig-1",
    roleId: "role-employee",
    managerId: null,
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    image: null,
    createdAt: new Date().toISOString(),
    updatedAt: null,
    archivedAt: null as string | null,
    remark: null as string | null,
  }

  const renderEditPage = (options?: {
    meData?: MeResponse
    employeeData?: typeof mockEmployeeData | null
  }) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    queryClient.setQueryData(ME_QUERY_KEY, options?.meData ?? baseMe)
    queryClient.setQueryData(["roles"], mockRoles)
    queryClient.setQueryData(
      employeeKeys.list({
        status: "active",
        departmentId: "dept-1",
        sortBy: "name",
        sortOrder: "asc",
        pageSize: 100,
      }),
      {
        items: [
          {
            id: "emp-root",
            name: "Super Admin",
            email: "super@krew.test",
            phoneNumber: "+919988776655",
            image: null,
            departmentId: null,
            department: null,
            designation: null,
            role: "super_admin",
            managerId: null,
            directReportCount: 1,
            isActiveManager: true,
            isRootAccount: true,
            status: "active",
            createdAt: new Date().toISOString(),
            archivedAt: null,
          },
          {
            id: "emp-eng-mgr",
            name: "Eng Peer Manager",
            email: "eng.mgr@krew.test",
            phoneNumber: "+919876543299",
            image: null,
            departmentId: "dept-1",
            department: "Engineering",
            designation: "Engineer",
            role: "employee",
            managerId: "emp-root",
            directReportCount: 0,
            isActiveManager: false,
            isRootAccount: false,
            status: "active",
            createdAt: new Date().toISOString(),
            archivedAt: null,
          },
          {
            id: "emp-hr-mgr",
            name: "HR Peer Manager",
            email: "hr.mgr@krew.test",
            phoneNumber: "+919876543288",
            image: null,
            departmentId: "dept-2",
            department: "HR",
            designation: "HR Lead",
            role: "employee",
            managerId: "emp-root",
            directReportCount: 0,
            isActiveManager: false,
            isRootAccount: false,
            status: "active",
            createdAt: new Date().toISOString(),
            archivedAt: null,
          },
          {
            id: "emp-123",
            name: "Existing Employee",
            email: "existing@krew.test",
            phoneNumber: "+919876543211",
            image: null,
            departmentId: "dept-1",
            department: "Engineering",
            designation: "Engineer",
            role: "employee",
            managerId: "emp-root",
            directReportCount: 0,
            isActiveManager: false,
            isRootAccount: false,
            status: "active",
            createdAt: new Date().toISOString(),
            archivedAt: null,
          },
        ],
        totalCount: 4,
        page: 1,
        pageSize: 100,
        totalPages: 1,
      }
    )

    if (options?.employeeData !== undefined) {
      queryClient.setQueryData(
        employeeKeys.detail("emp-123"),
        options.employeeData
      )
    }

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EditEmployeePageContent id="emp-123" />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders Edit Employee page and pre-populates existing data with tabs", () => {
    const html = renderEditPage({ employeeData: mockEmployeeData })
    expect(html).toContain("Existing Employee")
    expect(html).toContain("Personal Information")
    expect(html).toContain("Shift &amp; Schedule")
    expect(html).toContain("+919876543211")
    expect(html).toContain("existing@krew.test")
    expect(html).toContain('data-testid="edit-employee-save"')
    expect(html).toContain('data-testid="edit-employee-cancel"')
    expect(html).toContain("disabled")
    expect(html).toContain("Reporting Manager")
    expect(html).toContain("Super Admin")
    expect(html).toContain("Eng Peer Manager")
    expect(html).not.toContain("HR Peer Manager")
    expect(html).not.toContain('data-value="emp-123"')
  })

  it("shows Access Denied when user lacks employees.edit", () => {
    const html = renderEditPage({
      meData: { ...baseMe, rules: {} },
      employeeData: mockEmployeeData,
    })
    expect(html).toContain("Access Denied")
    expect(html).not.toContain("Existing Employee")
  })
})

describe("EmployeeDetailPageContent", () => {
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
        edit: ["all"],
        archive: ["all"],
      },
    },
  }

  const mockEmployeeData = {
    id: "emp-123",
    name: "Existing Employee",
    email: "existing@krew.test",
    phoneNumber: "+919876543211",
    departmentId: "dept-1",
    designationId: "desig-1",
    roleId: "role-employee",
    managerId: null,
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    image: null,
    createdAt: new Date().toISOString(),
    updatedAt: null,
    archivedAt: null as string | null,
    remark: null as string | null,
  }

  const renderDetailPage = (options?: {
    meData?: MeResponse
    employeeData?: typeof mockEmployeeData | null
  }) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    queryClient.setQueryData(ME_QUERY_KEY, options?.meData ?? baseMe)
    queryClient.setQueryData(["roles"], mockRoles)

    if (options?.employeeData !== undefined) {
      queryClient.setQueryData(
        employeeKeys.detail("emp-123"),
        options.employeeData
      )
    }

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EmployeeDetailPageContent id="emp-123" />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders employee details with edit and archive buttons for active employee", () => {
    const html = renderDetailPage({ employeeData: mockEmployeeData })
    expect(html).toContain(
      '<h1 class="font-sans text-heading-20 text-text">Existing Employee</h1>'
    )
    expect(html).toContain("existing@krew.test")
    expect(html).toContain("+919876543211")
    expect(html).toContain("Engineering")
    expect(html).toContain("Engineer")
    expect(html).toContain("Edit</button>")
    expect(html).toContain("Archive</button>")
  })

  it("renders archive date, remark and restore button for archived employee", () => {
    const html = renderDetailPage({
      employeeData: {
        ...mockEmployeeData,
        archivedAt: new Date().toISOString(),
        remark: "Resigned to pursue higher education",
      },
    })
    expect(html).toContain("Archived On")
    expect(html).toContain("Resigned to pursue higher education")
    expect(html).toContain("Restore</button>")
    expect(html).not.toContain("Archive</button>")
  })

  it("renders EmptyState and hides title when employee is not found", () => {
    const html = renderDetailPage({ employeeData: null })
    expect(html).toContain("Employee not found")
    expect(html).not.toContain("Existing Employee")
    expect(html).toContain("Back")
  })

  it("shows Access Denied when user lacks employees.view", () => {
    const html = renderDetailPage({
      meData: { ...baseMe, rules: {} },
      employeeData: mockEmployeeData,
    })
    expect(html).toContain("Access Denied")
    expect(html).not.toContain("Existing Employee")
  })
})

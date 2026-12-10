import { ApiError, applyApiFormError } from "@krew/infra/api-error"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { CreateEmployeeModal } from "./create-employee-modal"

const mockDepartments = [
  { id: "dept-1", name: "Engineering", archivedAt: null },
  { id: "dept-2", name: "Archived Dept", archivedAt: new Date() },
]

const mockDesignations = [
  {
    id: "desig-1",
    name: "Software Developer",
    departmentId: "dept-1",
    archivedAt: null,
  },
  {
    id: "desig-2",
    name: "Archived Desig",
    departmentId: "dept-1",
    archivedAt: new Date(),
  },
]

const mockRoles = [
  { id: "role-super", name: "super_admin", locked: true },
  { id: "role-admin", name: "admin", locked: false },
  { id: "role-manager", name: "manager", locked: false },
  { id: "role-employee", name: "employee", locked: false },
]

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

vi.mock("@krew/ui/components/modal", () => {
  const ModalComponent = ({
    children,
    open,
  }: {
    children: React.ReactNode
    open?: boolean
  }) => {
    return open ? <div data-testid="modal-root">{children}</div> : null
  }
  ModalComponent.displayName = "Modal"

  const Sub = ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  )
  Sub.displayName = "ModalSub"

  const CloseButton = () => <div>Close</div>
  CloseButton.displayName = "ModalCloseButton"

  ModalComponent.Backdrop = Sub
  ModalComponent.Content = Sub
  ModalComponent.Header = Sub
  ModalComponent.Title = Sub
  ModalComponent.Description = Sub
  ModalComponent.CloseButton = CloseButton
  ModalComponent.Body = Sub
  ModalComponent.Footer = Sub
  ModalComponent.Trigger = Sub

  return {
    Modal: ModalComponent,
  }
})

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

describe("CreateEmployeeModal", () => {
  const renderModal = (
    props?: Partial<Parameters<typeof CreateEmployeeModal>[0]>
  ) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    queryClient.setQueryData(["roles"], mockRoles)
    queryClient.setQueryData(
      [
        "employees",
        "list",
        {
          status: "active",
          sortBy: "name",
          sortOrder: "asc",
          pageSize: 100,
        },
      ],
      {
        items: [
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
            createdAt: new Date().toISOString(),
            archivedAt: null,
          },
          {
            id: "emp-leaf",
            name: "Leaf Employee",
            email: "leaf@krew.test",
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
            createdAt: new Date().toISOString(),
            archivedAt: null,
          },
        ],
        totalCount: 2,
        page: 1,
        pageSize: 100,
        totalPages: 1,
      }
    )

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <CreateEmployeeModal
            open={true}
            onOpenChange={() => {}}
            onSubmit={async () => {}}
            {...props}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders modal with fields and leaves out the locked role", () => {
    const html = renderModal()

    // Title and fields
    expect(html).toContain("Add Employee")
    expect(html).toContain("Full Name")
    expect(html).toContain("Mobile Number")
    expect(html).toContain("Work Email")
    expect(html).toContain("Profile Picture")

    // Departments: includes active, excludes archived
    expect(html).toContain("Engineering")
    expect(html).not.toContain("Archived Dept")

    // Designations: without department selected, shows prompt and no designations
    expect(html).toContain("Select department first")
    expect(html).not.toContain("Software Developer")
    expect(html).not.toContain("Archived Desig")

    // Roles: includes unlocked, leaves out locked super_admin
    expect(html).toContain("admin")
    expect(html).toContain("employee")
    expect(html).not.toContain("super_admin")

    // Reporting Manager picker: lists all active employees regardless of role and defaults to Super Admin
    expect(html).toContain("Reporting Manager")
    expect(html).toContain("Super Admin")
    expect(html).toContain("Leaf Employee")
  })

  it("maps DESIGNATION_NOT_IN_DEPARTMENT to designationId via applyApiFormError", () => {
    const setError = vi.fn()
    const setServerError = vi.fn()

    const desigError = new ApiError({
      status: 400,
      code: "DESIGNATION_NOT_IN_DEPARTMENT",
      message: "The selected designation does not belong to this department.",
    })

    applyApiFormError(desigError, {
      setError,
      setServerError,
      fieldMap: {
        DESIGNATION_NOT_IN_DEPARTMENT: "designationId",
      },
    })

    expect(setError).toHaveBeenCalledWith(
      "designationId",
      expect.objectContaining({
        type: "server",
        message: "The selected designation does not belong to this department.",
      })
    )
  })

  it("maps 409 conflict errors to the appropriate fields via applyApiFormError", () => {
    const setError = vi.fn()
    const setServerError = vi.fn()

    const phoneConflict = new ApiError({
      status: 409,
      code: "EMPLOYEE_PHONE_TAKEN",
      message: "An employee with this phone number already exists",
    })

    applyApiFormError(phoneConflict, {
      setError,
      setServerError,
      fieldMap: {
        EMPLOYEE_PHONE_TAKEN: "phoneNumber",
        EMPLOYEE_EMAIL_TAKEN: "email",
      },
    })

    expect(setError).toHaveBeenCalledWith(
      "phoneNumber",
      expect.objectContaining({
        type: "server",
        message: "An employee with this phone number already exists",
      })
    )

    const emailConflict = new ApiError({
      status: 409,
      code: "EMPLOYEE_EMAIL_TAKEN",
      message: "An employee with this email already exists",
    })

    applyApiFormError(emailConflict, {
      setError,
      setServerError,
      fieldMap: {
        EMPLOYEE_PHONE_TAKEN: "phoneNumber",
        EMPLOYEE_EMAIL_TAKEN: "email",
      },
    })

    expect(setError).toHaveBeenCalledWith(
      "email",
      expect.objectContaining({
        type: "server",
        message: "An employee with this email already exists",
      })
    )
  })
})

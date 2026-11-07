import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { ArchiveEmployeeDialog } from "./archive-employee-dialog"
import { EmployeeDetailModal } from "./employee-detail-modal"
import { EmployeeTable } from "./employee-table"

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

describe("EmployeeTable", () => {
  const mockEmployees: EmployeeSummaryResponse[] = [
    {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Diya Patel",
      email: "diya@krew.test",
      phoneNumber: "+919876543001",
      image: "https://example.com/diya.jpg",
      department: "Product",
      designation: "Product Designer",
      role: "employee",
      status: "active",
      createdAt: new Date().toISOString(),
      archivedAt: null,
    },
    {
      id: "00000000-0000-4000-8000-000000000002",
      name: "Vikram Singh",
      email: "vikram@krew.test",
      phoneNumber: "+919876543002",
      image: null,
      department: null,
      designation: null,
      role: "manager",
      status: "archived",
      createdAt: new Date().toISOString(),
      archivedAt: new Date().toISOString(),
    },
  ]

  const renderWithProviders = (ui: React.ReactNode) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(ME_QUERY_KEY, {
      id: "me-id",
      rules: {
        employees: {
          view: ["all"],
          edit: ["all"],
          archive: ["all"],
        },
      },
    })
    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>{ui}</LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders employee rows and data correctly", () => {
    const html = renderWithProviders(
      <EmployeeTable
        employees={mockEmployees}
        onEdit={vi.fn()}
        onViewDetails={vi.fn()}
      />
    )

    expect(html).toContain("Diya Patel")
    expect(html).toContain("diya@krew.test")
    expect(html).toContain("+919876543001")
    expect(html).toContain("Product")
    expect(html).toContain("Product Designer")
    expect(html).toContain("Active")

    expect(html).toContain("Vikram Singh")
    expect(html).toContain("vikram@krew.test")
    expect(html).toContain("No department")
    expect(html).toContain("No designation")
    expect(html).toContain("Archived")
  })

  it("renders empty state when employees list is empty", () => {
    const html = renderWithProviders(
      <EmployeeTable employees={[]} onEdit={vi.fn()} onViewDetails={vi.fn()} />
    )

    expect(html).toContain("No employees found")
    expect(html).toContain(
      "No employee records match your search criteria or filter."
    )
  })
})

describe("EmployeeDetailModal", () => {
  const mockEmployee: EmployeeSummaryResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Diya Patel",
    email: "diya@krew.test",
    phoneNumber: "+919876543001",
    image: null,
    department: "Product",
    designation: "Product Designer",
    role: "employee",
    status: "active",
    createdAt: new Date().toISOString(),
    archivedAt: null,
  }

  const renderWithProviders = (ui: React.ReactNode) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(ME_QUERY_KEY, {
      id: "me-id",
      rules: {
        employees: {
          view: ["all"],
          edit: ["all"],
          archive: ["all"],
        },
      },
    })
    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>{ui}</LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders employee details in modal", () => {
    const html = renderWithProviders(
      <EmployeeDetailModal
        employee={mockEmployee}
        open={true}
        onOpenChange={vi.fn()}
        onEdit={vi.fn()}
      />
    )

    expect(html).toContain("Employee Profile")
    expect(html).toContain("Diya Patel")
    expect(html).toContain("diya@krew.test")
    expect(html).toContain("+919876543001")
    expect(html).toContain("Product")
    expect(html).toContain("Product Designer")
  })

  it("renders archive date and restore button for archived employee", () => {
    const archivedEmployee: EmployeeSummaryResponse = {
      ...mockEmployee,
      status: "archived",
      archivedAt: new Date().toISOString(),
    }

    const html = renderWithProviders(
      <EmployeeDetailModal
        employee={archivedEmployee}
        open={true}
        onOpenChange={vi.fn()}
        onEdit={vi.fn()}
        onUnarchive={vi.fn()}
      />
    )

    expect(html).toContain("Archived On")
    expect(html).toContain("Restore")
  })
})

describe("ArchiveEmployeeDialog", () => {
  const mockEmployee: EmployeeSummaryResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Diya Patel",
    email: "diya@krew.test",
    phoneNumber: "+919876543001",
    image: null,
    department: "Product",
    designation: "Product Designer",
    role: "employee",
    status: "active",
    createdAt: new Date().toISOString(),
    archivedAt: null,
  }

  const renderWithProviders = (ui: React.ReactNode) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>{ui}</LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders confirmation details and action buttons", () => {
    const html = renderWithProviders(
      <ArchiveEmployeeDialog
        employee={mockEmployee}
        open={true}
        onOpenChange={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    expect(html).toContain("Archive Employee")
    expect(html).toContain("Diya Patel")
    expect(html).toContain("Reason for archiving")
    expect(html).toContain("Cancel")
    expect(html).toContain("Archive")
  })
})

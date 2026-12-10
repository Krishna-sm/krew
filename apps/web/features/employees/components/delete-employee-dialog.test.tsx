import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import {
  DeleteEmployeeDialog,
  type DeleteEmployeeDialogProps,
} from "./delete-employee-dialog"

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

describe("DeleteEmployeeDialog", () => {
  const mockEmployee: EmployeeSummaryResponse = {
    id: "emp-1",
    name: "John Doe",
    email: "john@example.com",
    phoneNumber: "+1234567890",
    image: null,
    departmentId: "dept-1",
    department: "Engineering",
    designation: "Software Engineer",
    role: "employee",
    managerId: "emp-root",
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    archivedAt: null,
  }

  const renderDialog = (props: Partial<DeleteEmployeeDialogProps> = {}) => {
    return renderToString(
      <LocalsProvider>
        <DeleteEmployeeDialog
          open={true}
          onOpenChange={() => {}}
          employee={mockEmployee}
          onConfirm={() => {}}
          {...props}
        />
      </LocalsProvider>
    )
  }

  it("returns empty string when employee is null", () => {
    const html = renderDialog({ employee: null })
    expect(html).toBe("")
  })

  it("returns empty string when open is false", () => {
    const html = renderDialog({ open: false })
    expect(html).toBe("")
  })

  it("renders delete dialog with employee details and enabled buttons", () => {
    const html = renderDialog()

    expect(html).toContain("Delete Employee")
    expect(html).toContain("John Doe")
    expect(html).toContain(
      "Are you sure you want to delete John Doe? This action cannot be undone and will permanently remove their records."
    )
    expect(html).toContain("Cancel")
    expect(html).toContain("Delete")
    expect(html).not.toMatch(
      /<button[^>]*\sdisabled(?:=""|(?=[\s>]))[^>]*>[\s\S]*?Delete[\s\S]*?<\/button>/
    )
  })

  it("disables both buttons when isDeleting is true", () => {
    const html = renderDialog({
      isDeleting: true,
    })

    expect(html).toMatch(
      /<button[^>]*\sdisabled(?:=""|(?=[\s>]))[^>]*>[\s\S]*?Cancel[\s\S]*?<\/button>/
    )
    expect(html).toMatch(
      /<button[^>]*\sdisabled(?:=""|(?=[\s>]))[^>]*>[\s\S]*?Delete[\s\S]*?<\/button>/
    )
  })
})

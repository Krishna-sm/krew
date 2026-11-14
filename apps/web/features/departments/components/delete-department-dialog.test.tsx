import type { DepartmentSummaryResponse } from "@krew/contracts-department"
import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import {
  DeleteDepartmentDialog,
  type DeleteDepartmentDialogProps,
} from "./delete-department-dialog"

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

describe("DeleteDepartmentDialog", () => {
  const mockDeptNoMembers: DepartmentSummaryResponse = {
    id: "dept-1",
    name: "Engineering",
    code: "ENG",
    slug: "engineering",
    description: "Core engineering team",
    leadId: null,
    lead: null,
    memberCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    archivedAt: null,
    remark: null,
  }

  const mockDeptWithMembers: DepartmentSummaryResponse = {
    ...mockDeptNoMembers,
    id: "dept-2",
    memberCount: 5,
  }

  const renderDialog = (props: Partial<DeleteDepartmentDialogProps> = {}) => {
    return renderToString(
      <LocalsProvider>
        <DeleteDepartmentDialog
          open={true}
          onOpenChange={() => {}}
          department={mockDeptNoMembers}
          onConfirm={() => {}}
          {...props}
        />
      </LocalsProvider>
    )
  }

  it("returns empty string when department is null", () => {
    const html = renderDialog({ department: null })
    expect(html).toBe("")
  })

  it("returns empty string when open is false", () => {
    const html = renderDialog({ open: false })
    expect(html).toBe("")
  })

  it("renders delete dialog with enabled delete button when department has 0 members", () => {
    const html = renderDialog({ department: mockDeptNoMembers })

    expect(html).toContain("Delete Department")
    expect(html).toContain("Engineering (ENG)")
    expect(html).toContain(
      "Are you sure you want to delete &quot;Engineering&quot;?"
    )
    expect(html).toContain("Cancel")
    expect(html).toContain("Delete")
    // Delete button should not be disabled
    expect(html).not.toMatch(
      /<button[^>]*\sdisabled(?:=""|(?=[\s>]))[^>]*>[\s\S]*?Delete[\s\S]*?<\/button>/
    )
  })

  it("renders warning notice and disables delete button when department has members", () => {
    const onTransferClick = vi.fn()
    const html = renderDialog({
      department: mockDeptWithMembers,
      onTransferClick,
    })

    expect(html).toContain("Delete Department")
    expect(html).toContain("This department currently has 5 assigned member(s)")
    expect(html).toContain("Transfer")
    // Delete button should be disabled
    expect(html).toMatch(
      /<button[^>]*\sdisabled(?:=""|(?=[\s>]))[^>]*>[\s\S]*?Delete[\s\S]*?<\/button>/
    )
  })

  it("disables both buttons when isDeleting is true", () => {
    const html = renderDialog({
      department: mockDeptNoMembers,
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

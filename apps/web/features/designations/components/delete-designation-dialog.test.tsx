import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import {
  DeleteDesignationDialog,
  type DeleteDesignationDialogProps,
} from "./delete-designation-dialog"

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

describe("DeleteDesignationDialog", () => {
  const mockDesigNoHeadcount: DesignationSummaryResponse = {
    id: "desig-1",
    name: "Architect",
    description: "System Architect",
    departmentId: null,
    headcount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    archivedAt: null,
    remark: null,
  }

  const mockDesigWithHeadcount: DesignationSummaryResponse = {
    ...mockDesigNoHeadcount,
    id: "desig-2",
    headcount: 3,
  }

  const renderDialog = (props: Partial<DeleteDesignationDialogProps> = {}) => {
    return renderToString(
      <LocalsProvider>
        <DeleteDesignationDialog
          open={true}
          onOpenChange={() => {}}
          designation={mockDesigNoHeadcount}
          onConfirm={() => {}}
          {...props}
        />
      </LocalsProvider>
    )
  }

  it("returns empty string when designation is null", () => {
    const html = renderDialog({ designation: null })
    expect(html).toBe("")
  })

  it("returns empty string when open is false", () => {
    const html = renderDialog({ open: false })
    expect(html).toBe("")
  })

  it("renders delete dialog with enabled delete button when headcount is 0", () => {
    const html = renderDialog({ designation: mockDesigNoHeadcount })

    expect(html).toContain("Delete Designation")
    expect(html).toContain("Architect")
    expect(html).toContain(
      "Are you sure you want to delete &quot;Architect&quot;?"
    )
    expect(html).toContain("Cancel")
    expect(html).toContain("Delete")
    expect(html).not.toMatch(
      /<button[^>]*\sdisabled(?:=""|(?=[\s>]))[^>]*>[\s\S]*?Delete[\s\S]*?<\/button>/
    )
  })

  it("renders warning notice and disables delete button when headcount > 0", () => {
    const onTransferClick = vi.fn()
    const html = renderDialog({
      designation: mockDesigWithHeadcount,
      onTransferClick,
    })

    expect(html).toContain("Delete Designation")
    expect(html).toContain(
      "This designation is currently held by 3 employee(s)"
    )
    expect(html).toContain("Transfer")
    expect(html).toMatch(
      /<button[^>]*\sdisabled(?:=""|(?=[\s>]))[^>]*>[\s\S]*?Delete[\s\S]*?<\/button>/
    )
  })

  it("disables both buttons when isDeleting is true", () => {
    const html = renderDialog({
      designation: mockDesigNoHeadcount,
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

import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { ArchiveDesignationDialog } from "../components/archive-designation-dialog"
import { mockDesignations } from "./fixtures"

const meta = {
  title: "Features/Designations/ArchiveDesignationDialog",
  component: ArchiveDesignationDialog,
  parameters: {
    layout: "centered",
  },
  args: {
    open: false,
    onOpenChange: () => {},
    designation: null,
    onConfirm: async () => {},
  },
  decorators: [
    (Story) => (
      <LocalsProvider locale={locales[0]}>
        <Story />
      </LocalsProvider>
    ),
  ],
} satisfies Meta<typeof ArchiveDesignationDialog>

export default meta
type Story = StoryObj<typeof meta>

function ArchiveDialogStoryWrapper({
  designation,
  onTransferClick,
}: {
  designation: DesignationSummaryResponse | null
  onTransferClick?: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const buttonLabel = "Open Archive Dialog"

  return (
    <div className="p-6">
      <Button variant="destructive" onClick={() => setOpen(true)}>
        {buttonLabel}
      </Button>
      <ArchiveDesignationDialog
        open={open}
        onOpenChange={setOpen}
        designation={designation}
        availableDesignations={mockDesignations}
        onConfirm={async () => {
          setOpen(false)
        }}
        onTransferClick={onTransferClick ?? (() => {})}
      />
    </div>
  )
}

export const ZeroMembers: Story = {
  render: () => (
    <ArchiveDialogStoryWrapper
      designation={
        mockDesignations.find((d) => d.headcount === 0 && !d.archivedAt) ??
        mockDesignations[0]!
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByText("Open Archive Dialog"))

    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog")
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("heading", { name: "Archive Designation" })
      ).toBeVisible()
    )
    await expect(
      within(dialog).getByLabelText("Reason for archiving")
    ).toBeVisible()
  },
}

export const HasMembers: Story = {
  render: () => (
    <ArchiveDialogStoryWrapper
      designation={
        mockDesignations.find((d) => d.headcount > 0 && !d.archivedAt) ?? null
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByText("Open Archive Dialog"))

    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog")
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await waitFor(() =>
      expect(within(dialog).getByText("Active members detected")).toBeVisible()
    )
  },
}

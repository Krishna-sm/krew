import type { DepartmentSummaryResponse } from "@krew/contracts-department"
import { locales } from "@krew/locals"
import { LocalsProvider, useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { ArchiveDepartmentDialog } from "../components/archive-department-dialog"
import { mockDepartments } from "./fixtures"

const meta = {
  title: "Features/Departments/ArchiveDepartmentDialog",
  component: ArchiveDepartmentDialog,
  parameters: {
    layout: "centered",
  },
  args: {
    open: false,
    onOpenChange: () => {},
    department: null,
    onConfirm: async () => {},
  },
  decorators: [
    (Story) => (
      <LocalsProvider locale={locales[0]}>
        <Story />
      </LocalsProvider>
    ),
  ],
} satisfies Meta<typeof ArchiveDepartmentDialog>

export default meta
type Story = StoryObj<typeof meta>

function ArchiveDialogStoryWrapper({
  department,
  onTransferClick,
}: {
  department: DepartmentSummaryResponse | null
  onTransferClick?: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const { t } = useT()

  return (
    <div className="p-6">
      <Button variant="destructive" onClick={() => setOpen(true)}>
        {t("common.actions.open")}
      </Button>
      <ArchiveDepartmentDialog
        open={open}
        onOpenChange={setOpen}
        department={department}
        onConfirm={async () => {
          setOpen(false)
        }}
        onTransferClick={onTransferClick ?? (() => {})}
      />
    </div>
  )
}

export const CanArchive: Story = {
  render: () => (
    <ArchiveDialogStoryWrapper department={mockDepartments[4] ?? null} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Open" }))

    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog")
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("heading", { name: "Archive Department" })
      ).toBeVisible()
    )
    await expect(
      within(dialog).getByLabelText("Reason for archiving")
    ).toBeVisible()
  },
}

export const HasMembersBlocked: Story = {
  render: () => (
    <ArchiveDialogStoryWrapper
      department={mockDepartments[0] ?? null}
      onTransferClick={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Open" }))

    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog")
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await waitFor(() =>
      expect(within(dialog).getByText("Active members detected")).toBeVisible()
    )
    await expect(
      within(dialog).getByRole("button", { name: "Transfer" })
    ).toBeVisible()
  },
}

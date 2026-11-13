import { locales } from "@krew/locals"
import { LocalsProvider, useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { CreateDepartmentModal } from "../components/create-department-modal"

const meta = {
  title: "Features/Departments/CreateDepartmentModal",
  component: CreateDepartmentModal,
  parameters: {
    layout: "centered",
  },
  args: {
    open: false,
    onOpenChange: () => {},
    onSubmit: async () => {},
  },
  decorators: [
    (Story) => (
      <LocalsProvider locale={locales[0]}>
        <Story />
      </LocalsProvider>
    ),
  ],
} satisfies Meta<typeof CreateDepartmentModal>

export default meta
type Story = StoryObj<typeof meta>

function CreateDepartmentModalStoryWrapper(props: { isSubmitting?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const { t } = useT()

  return (
    <div className="p-6">
      <Button variant="primary" onClick={() => setOpen(true)}>
        {t("common.actions.open")}
      </Button>
      <CreateDepartmentModal
        open={open}
        onOpenChange={setOpen}
        onSubmit={async () => {
          setOpen(false)
        }}
        isSubmitting={props.isSubmitting}
      />
    </div>
  )
}

export const Default: Story = {
  render: () => <CreateDepartmentModalStoryWrapper />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Open" }))

    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog")
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await waitFor(() =>
      expect(within(dialog).getByText("Add Department")).toBeVisible()
    )
    await expect(
      within(dialog).getByLabelText(/Department Name/i)
    ).toBeVisible()
    await expect(
      within(dialog).getByLabelText(/Department Code/i)
    ).toBeVisible()
  },
}

export const Submitting: Story = {
  render: () => <CreateDepartmentModalStoryWrapper isSubmitting />,
}

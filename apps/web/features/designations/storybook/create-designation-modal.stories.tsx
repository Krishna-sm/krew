import { locales } from "@krew/locals"
import { LocalsProvider, useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { CreateDesignationModal } from "../components/create-designation-modal"

const meta = {
  title: "Features/Designations/CreateDesignationModal",
  component: CreateDesignationModal,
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
} satisfies Meta<typeof CreateDesignationModal>

export default meta
type Story = StoryObj<typeof meta>

function CreateDesignationModalStoryWrapper(props: { isSubmitting?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const { t } = useT()

  return (
    <div className="p-6">
      <Button variant="primary" onClick={() => setOpen(true)}>
        {t("common.actions.open")}
      </Button>
      <CreateDesignationModal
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
  render: () => <CreateDesignationModalStoryWrapper />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Open" }))

    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog")
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await waitFor(() =>
      expect(within(dialog).getByText("Add Designation")).toBeVisible()
    )
    await expect(
      within(dialog).getByLabelText(/Designation Name/i)
    ).toBeVisible()
  },
}

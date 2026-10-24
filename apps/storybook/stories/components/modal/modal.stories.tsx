import { Button, Field, Input, Modal, Typography } from "@krew/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

const meta = {
  title: "Components/Modal",
  component: Modal,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    dismissible: {
      control: "boolean",
      description: "Allow Escape and backdrop clicks to close the modal",
    },
  },
  args: {
    dismissible: true,
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

export const Default: Story = {
  render: (args) => {
    const [open, setOpen] = React.useState(false)
    return (
      <Modal {...args} open={open} onOpenChange={setOpen}>
        <Modal.Trigger asChild>
          <Button>Apply for leave</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Apply for leave</Modal.Title>
            <Modal.Description>
              Your manager is notified as soon as you submit.
            </Modal.Description>
            <Modal.CloseButton />
          </Modal.Header>
          <Modal.Body>
            <Field>
              <Field.Label>Reason</Field.Label>
              <Input placeholder="Family function" />
            </Field>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Submit</Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    )
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Apply for leave" })
    await userEvent.click(trigger)

    const dialog = await screen.findByRole("dialog")
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await expect(dialog).toHaveAccessibleName("Apply for leave")
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true)
    )

    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    // Base UI focus guards sit just outside the popup and bounce focus back in.
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true)
    )

    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

export const Scrollable: Story = {
  render: (args) => {
    const [open, setOpen] = React.useState(false)
    return (
      <Modal {...args} open={open} onOpenChange={setOpen}>
        <Modal.Trigger asChild>
          <Button variant="secondary">Read leave policy</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Leave policy</Modal.Title>
            <Modal.Description>Effective from 1 April 2026.</Modal.Description>
            <Modal.CloseButton />
          </Modal.Header>
          <Modal.Body data-testid="modal-body">
            <div className="flex flex-col gap-4">
              {Array.from({ length: 16 }, (_, i) => (
                <Typography key={i} as="p" variant="body-14" color="text">
                  {i + 1}. Casual leave must be applied at least one working day
                  in advance. Sick leave of more than two consecutive days needs
                  a medical certificate uploaded within a week of rejoining.
                </Typography>
              ))}
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button onClick={() => setOpen(false)}>Got it</Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Read leave policy" })
    )
    const dialog = await screen.findByRole("dialog")
    const body = within(dialog).getByTestId("modal-body")
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
    await expect(dialog.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight
    )
    await userEvent.keyboard("{Escape}")
  },
}

export const NotDismissible: Story = {
  args: {
    dismissible: false,
  },
  render: (args) => {
    const [open, setOpen] = React.useState(false)
    return (
      <Modal {...args} open={open} onOpenChange={setOpen}>
        <Modal.Trigger asChild>
          <Button variant="destructive">Discard draft</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Discard this draft?</Modal.Title>
            <Modal.Description>
              Escape and backdrop clicks are ignored. Pick an action to
              continue.
            </Modal.Description>
          </Modal.Header>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Keep editing
            </Button>
            <Button variant="destructive" onClick={() => setOpen(false)}>
              Discard
            </Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Discard draft" }))
    await screen.findByRole("dialog")

    await userEvent.keyboard("{Escape}")
    await userEvent.click(screen.getByTestId("modal-backdrop"))
    await expect(screen.getByRole("dialog")).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Keep editing" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "../button"
import { Field } from "../field"
import { Input } from "../input"
import { Typography } from "../typography"
import { Popover } from "./popover"

const meta = {
  title: "Components/Popover",
  component: Popover,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    dismissible: {
      control: "boolean",
      description: "When false, outside clicks and Escape are ignored",
    },
    modal: {
      control: "boolean",
      description: "Trap focus and lock background scroll",
    },
  },
  args: {
    dismissible: true,
    modal: false,
  },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

const expectClosed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())

export const Default: Story = {
  render: (args) => (
    <Popover {...args}>
      <Popover.Trigger asChild>
        <Button variant="secondary">View details</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="center" sideOffset={8}>
          <Popover.Popup>
            <Popover.Arrow />
            <Popover.Title>Attendance policy</Popover.Title>
            <Popover.Description>
              Check-ins after 10:00 AM are flagged as half-day requests per
              company policy.
            </Popover.Description>
            <Popover.CloseButton />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "View details" })
    await userEvent.click(trigger)

    const popup = await screen.findByRole("dialog")
    await expect(popup).toHaveAccessibleName("Attendance policy")
    await expect(trigger).toHaveAttribute("aria-expanded", "true")

    await userEvent.keyboard("{Escape}")
    await expectClosed()
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
  },
}

export const Placements: Story = {
  render: () => {
    const placements = [
      { side: "top", align: "center", label: "Top" },
      { side: "bottom", align: "center", label: "Bottom" },
      { side: "left", align: "center", label: "Left" },
      { side: "right", align: "center", label: "Right" },
    ] as const

    return (
      <div className="grid grid-cols-2 gap-8 p-12">
        {placements.map(({ side, align, label }) => (
          <Popover key={label}>
            <Popover.Trigger asChild>
              <Button variant="secondary">{label}</Button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side={side} align={align} sideOffset={8}>
                <Popover.Popup>
                  <Popover.Arrow />
                  <Popover.Title>{label} Popover</Popover.Title>
                  <Popover.Description>
                    Positioned on the {side} with {align} alignment.
                  </Popover.Description>
                  <Popover.CloseButton />
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover>
        ))}
      </div>
    )
  },
  play: async ({ canvas }) => {
    for (const label of ["Top", "Bottom", "Left", "Right"]) {
      await userEvent.click(canvas.getByRole("button", { name: label }))
      const popup = await screen.findByRole("dialog")
      await expect(popup).toHaveAccessibleName(`${label} Popover`)
      await userEvent.click(
        within(popup).getByRole("button", { name: "Close" })
      )
      await expectClosed()
    }
  },
}

export const InteractiveForm: Story = {
  render: () => {
    const [note, setNote] = React.useState("")
    const [saved, setSaved] = React.useState(false)

    return (
      <Popover>
        <Popover.Trigger asChild>
          <Button variant="primary">Add note</Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={8}>
            <Popover.Popup className="w-80">
              <Popover.Arrow />
              <Popover.Title>Quick note</Popover.Title>
              <Popover.Description>
                Attach a note to this attendance log.
              </Popover.Description>
              <div className="mt-3 space-y-3">
                <Field>
                  <Field.Label>Note text</Field.Label>
                  <Input
                    placeholder="Enter reason or context"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Field>
                <div className="flex items-center justify-between">
                  {saved ? (
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="status-approved"
                    >
                      Saved!
                    </Typography>
                  ) : (
                    <span />
                  )}
                  <div className="flex gap-2">
                    <Popover.Close asChild>
                      <Button size="sm" variant="ghost">
                        Cancel
                      </Button>
                    </Popover.Close>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setSaved(true)
                        setTimeout(() => setSaved(false), 2000)
                      }}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </div>
              <Popover.CloseButton />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add note" }))
    const popup = await screen.findByRole("dialog")

    const note = within(popup).getByLabelText("Note text")
    await userEvent.type(note, "Late train")
    await expect(note).toHaveValue("Late train")

    await userEvent.click(within(popup).getByRole("button", { name: "Save" }))
    await expect(await within(popup).findByText("Saved!")).toBeVisible()

    await userEvent.click(within(popup).getByRole("button", { name: "Cancel" }))
    await expectClosed()
  },
}

export const NonDismissible: Story = {
  render: () => (
    <Popover dismissible={false}>
      <Popover.Trigger asChild>
        <Button variant="destructive">Require action</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" sideOffset={8}>
          <Popover.Popup>
            <Popover.Arrow />
            <Popover.Title>Action required</Popover.Title>
            <Popover.Description>
              Outside clicks and the Escape key are disabled. You must click
              Acknowledge to close.
            </Popover.Description>
            <div className="mt-4 flex justify-end">
              <Popover.Close asChild>
                <Button size="sm" variant="primary">
                  Acknowledge
                </Button>
              </Popover.Close>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Require action" })
    )
    const popup = await screen.findByRole("dialog")

    await userEvent.keyboard("{Escape}")
    await userEvent.click(document.body)
    await expect(screen.getByRole("dialog")).toBe(popup)

    await userEvent.click(
      within(popup).getByRole("button", { name: "Acknowledge" })
    )
    await expectClosed()
  },
}

export const ModalWithBackdrop: Story = {
  render: () => (
    <Popover modal={true}>
      <Popover.Trigger asChild>
        <Button variant="secondary">Modal popover</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Backdrop />
        <Popover.Positioner side="bottom" sideOffset={8}>
          <Popover.Popup>
            <Popover.Arrow />
            <Popover.Title>Modal Popover</Popover.Title>
            <Popover.Description>
              Renders with a dimmed backdrop and traps keyboard focus.
            </Popover.Description>
            <Popover.CloseButton />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Modal popover" }))
    const popup = await screen.findByRole("dialog")
    await expect(popup).toHaveAccessibleName("Modal Popover")
    await waitFor(() =>
      expect(popup.contains(document.activeElement)).toBe(true)
    )

    await userEvent.click(within(popup).getByRole("button", { name: "Close" }))
    await expectClosed()
  },
}

export const Controlled: Story = {
  render: () => {
    const [open, setOpen] = React.useState(false)

    return (
      <div className="flex flex-col items-center gap-4">
        <Button variant="secondary" onClick={() => setOpen((prev) => !prev)}>
          External toggle (Status: {open ? "Open" : "Closed"})
        </Button>
        <Popover open={open} onOpenChange={setOpen}>
          <Popover.Trigger asChild>
            <Button variant="primary">Controlled Popover</Button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner side="bottom" sideOffset={8}>
              <Popover.Popup>
                <Popover.Arrow />
                <Popover.Title>Controlled state</Popover.Title>
                <Popover.Description>
                  This popover open state is controlled by parent state.
                </Popover.Description>
                <Popover.CloseButton />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: /External toggle/ })
    await expect(toggle).toHaveTextContent("Status: Closed")

    await userEvent.click(toggle)
    const popup = await screen.findByRole("dialog")
    await expect(popup).toHaveAccessibleName("Controlled state")
    await expect(toggle).toHaveTextContent("Status: Open")

    await userEvent.click(within(popup).getByRole("button", { name: "Close" }))
    await expectClosed()
    await expect(toggle).toHaveTextContent("Status: Closed")
  },
}

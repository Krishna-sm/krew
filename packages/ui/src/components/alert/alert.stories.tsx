import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { FallenDotIllustration } from "../../illustration"
import { Button } from "../button"
import { Icon } from "../icon"
import { Alert, type AlertProps } from "./alert"

const meta = {
  title: "Components/Alert",
  component: Alert,
  parameters: {
    layout: "centered",
  },
  args: {
    open: false,
    title: "Alert Title",
    onOpenChange: () => {},
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

async function openAlert(
  canvas: ReturnType<typeof within>,
  trigger: string,
  title: string
) {
  await userEvent.click(canvas.getByRole("button", { name: trigger }))
  const dialog = await screen.findByRole("alertdialog")
  await expect(dialog).toHaveAccessibleName(title)
  return dialog
}

async function expectClosed() {
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
}

function AlertDemo({
  triggerText,
  ...props
}: Omit<AlertProps, "open" | "onOpenChange"> & { triggerText: string }) {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex items-center justify-center p-6">
      <Button onClick={() => setOpen(true)}>{triggerText}</Button>
      <Alert
        {...props}
        open={open}
        onOpenChange={setOpen}
        actions={props.actions?.map((action) => ({
          ...action,
          onClick: () => {
            action.onClick?.()
            action.onPress?.()
            setOpen(false)
          },
        }))}
      />
    </div>
  )
}

export const Default: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Confirmation Alert"
      title="Save Changes?"
      description="Your profile updates will be visible to your team immediately."
      actions={[
        {
          children: "Cancel",
          variant: "secondary",
        },
        {
          children: "Confirm",
          variant: "primary",
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openAlert(
      canvas,
      "Open Confirmation Alert",
      "Save Changes?"
    )
    await expect(dialog).toHaveAccessibleDescription(
      "Your profile updates will be visible to your team immediately."
    )
    await expect(
      within(dialog).queryByTestId("alert-brand")
    ).not.toBeInTheDocument()
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" })
    )
    await expectClosed()

    await openAlert(canvas, "Open Confirmation Alert", "Save Changes?")
    await userEvent.keyboard("{Escape}")
    await expectClosed()
  },
}

export const Destructive: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Destructive Alert"
      brand={
        <div className="flex size-12 items-center justify-center rounded-full bg-status-rejected-bg text-status-rejected">
          <Icon name="WarningCircle" size={24} />
        </div>
      }
      title="Delete Leave Application?"
      description="This action cannot be undone. You will need to submit a new application."
      actions={[
        {
          children: "Keep Application",
          variant: "secondary",
        },
        {
          children: "Delete",
          variant: "destructive",
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openAlert(
      canvas,
      "Open Destructive Alert",
      "Delete Leave Application?"
    )
    await waitFor(() =>
      expect(within(dialog).getByTestId("alert-brand")).toBeVisible()
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Delete" })
    )
    await expectClosed()
  },
}

export const WithBrandIllustration: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Illustrated Alert"
      brand={
        <div className="flex h-20 w-32 items-center justify-center">
          <FallenDotIllustration />
        </div>
      }
      title="Session Expired"
      description="Your session has timed out due to inactivity. Please sign in again to continue."
      actions={[
        {
          children: "Sign In",
          variant: "primary",
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openAlert(
      canvas,
      "Open Illustrated Alert",
      "Session Expired"
    )
    const brand = within(dialog).getByTestId("alert-brand")
    await expect(brand.querySelector("svg")).not.toBeNull()
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Sign In" })
    )
    await expectClosed()
  },
}

export const NotDismissible: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Mandatory Update Alert"
      dismissible={false}
      brand={
        <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-text">
          <Icon name="WarningCircle" size={24} />
        </div>
      }
      title="Required App Update"
      description="A required security update is available. You must update to the latest version to continue using Krew."
      actions={[
        {
          children: "Update Now",
          variant: "primary",
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openAlert(
      canvas,
      "Open Mandatory Update Alert",
      "Required App Update"
    )
    await userEvent.keyboard("{Escape}")
    await expect(screen.getByRole("alertdialog")).toBe(dialog)
    await waitFor(() => expect(dialog).toBeVisible())
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Update Now" })
    )
    await expectClosed()
  },
}

export const MultipleActions: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Multi-action Alert"
      title="Choose Export Format"
      description="Select the file format for your monthly attendance report."
      actions={[
        {
          children: "Download PDF",
          variant: "secondary",
        },
        {
          children: "Download CSV",
          variant: "secondary",
        },
        {
          children: "Cancel",
          variant: "ghost",
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openAlert(
      canvas,
      "Open Multi-action Alert",
      "Choose Export Format"
    )
    const actions = within(within(dialog).getByTestId("alert-actions"))
    await expect(
      actions.getAllByRole("button").map((button) => button.textContent)
    ).toEqual(["Download PDF", "Download CSV", "Cancel"])
    await userEvent.click(actions.getByRole("button", { name: "Download CSV" }))
    await expectClosed()
  },
}

export const LongContent: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Long Content Alert"
      title="Terms of Service & Data Policy Update"
      description="We have recently revised our workplace data retention guidelines. By continuing, you acknowledge that your attendance, check-in geolocation timestamps, and leave records are processed according to company security compliance regulations."
      actions={[
        {
          children: "I Understand",
          variant: "primary",
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openAlert(
      canvas,
      "Open Long Content Alert",
      "Terms of Service & Data Policy Update"
    )
    await waitFor(() =>
      expect(
        within(dialog).getByText(/workplace data retention guidelines/)
      ).toBeVisible()
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "I Understand" })
    )
    await expectClosed()
  },
}

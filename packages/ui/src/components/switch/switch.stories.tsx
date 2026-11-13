import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { Button } from "../button"
import { Typography } from "../typography"
import { Switch } from "./switch"

const meta = {
  title: "Components/Switch",
  component: Switch,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    checked: {
      control: "boolean",
      description: "Whether the switch is checked (controlled)",
    },
    defaultChecked: {
      control: "boolean",
      description: "Initial checked state (uncontrolled)",
    },
    disabled: {
      control: "boolean",
      description: "Disables interaction and applies dimmed opacity",
    },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Switch testID="switch-default" accessibilityLabel="Default switch" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const switchEl = canvas.getByRole("switch", { name: "Default switch" })
    await expect(switchEl).toHaveAttribute("aria-checked", "false")
    await userEvent.click(switchEl)
    await expect(switchEl).toHaveAttribute("aria-checked", "true")
    await userEvent.click(switchEl)
    await expect(switchEl).toHaveAttribute("aria-checked", "false")
  },
}

function ControlledSwitchDemo() {
  const [checked, setChecked] = React.useState(false)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Switch
          checked={checked}
          onCheckedChange={setChecked}
          testID="controlled-switch"
          accessibilityLabel="Controlled notifications"
        />
        <Typography variant="body-14" color="text">
          Status: {checked ? "Enabled" : "Disabled"}
        </Typography>
      </div>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setChecked((prev) => !prev)}
        >
          Toggle Externally
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setChecked(false)}>
          Reset to Off
        </Button>
      </div>
    </div>
  )
}

export const Controlled: Story = {
  render: () => <ControlledSwitchDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const switchEl = canvas.getByRole("switch", {
      name: "Controlled notifications",
    })
    const toggleBtn = canvas.getByRole("button", { name: "Toggle Externally" })
    const resetBtn = canvas.getByRole("button", { name: "Reset to Off" })

    await expect(switchEl).toHaveAttribute("aria-checked", "false")
    await expect(canvas.getByText("Status: Disabled")).toBeVisible()

    await userEvent.click(toggleBtn)
    await expect(switchEl).toHaveAttribute("aria-checked", "true")
    await expect(canvas.getByText("Status: Enabled")).toBeVisible()

    await userEvent.click(resetBtn)
    await expect(switchEl).toHaveAttribute("aria-checked", "false")
    await expect(canvas.getByText("Status: Disabled")).toBeVisible()

    await userEvent.click(switchEl)
    await expect(switchEl).toHaveAttribute("aria-checked", "true")
    await expect(canvas.getByText("Status: Enabled")).toBeVisible()
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Switch
          disabled
          defaultChecked={false}
          accessibilityLabel="Disabled unchecked switch"
        />
        <Typography variant="body-14" color="text-muted">
          Disabled (Unchecked)
        </Typography>
      </div>
      <div className="flex items-center gap-3">
        <Switch
          disabled
          defaultChecked={true}
          accessibilityLabel="Disabled checked switch"
        />
        <Typography variant="body-14" color="text-muted">
          Disabled (Checked)
        </Typography>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const uncheckedSwitch = canvas.getByRole("switch", {
      name: "Disabled unchecked switch",
    })
    const checkedSwitch = canvas.getByRole("switch", {
      name: "Disabled checked switch",
    })

    await expect(uncheckedSwitch).toHaveAttribute("aria-disabled", "true")
    await expect(uncheckedSwitch).toHaveAttribute("aria-checked", "false")
    await userEvent.click(uncheckedSwitch)
    await expect(uncheckedSwitch).toHaveAttribute("aria-checked", "false")

    await expect(checkedSwitch).toHaveAttribute("aria-disabled", "true")
    await expect(checkedSwitch).toHaveAttribute("aria-checked", "true")
    await userEvent.click(checkedSwitch)
    await expect(checkedSwitch).toHaveAttribute("aria-checked", "true")
  },
}

function ComposedWithTypographyDemo() {
  const [enabled, setEnabled] = React.useState(true)
  return (
    <div className="max-w-md space-y-4 rounded-card border border-border bg-surface p-4">
      <label className="flex cursor-pointer items-center justify-between">
        <div className="flex flex-col">
          <Typography variant="body-14-medium" color="text">
            Push Notifications
          </Typography>
          <Typography variant="caption-12" color="text-muted">
            Receive updates on your attendance and shift approvals
          </Typography>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={setEnabled}
          accessibilityLabel="Push Notifications"
        />
      </label>
    </div>
  )
}

export const ComposedWithTypography: Story = {
  render: () => <ComposedWithTypographyDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const switchEl = canvas.getByRole("switch", { name: "Push Notifications" })
    await expect(switchEl).toHaveAttribute("aria-checked", "true")
    await userEvent.click(switchEl)
    await expect(switchEl).toHaveAttribute("aria-checked", "false")
  },
}

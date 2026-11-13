import { NOTICE_VARIANTS } from "@krew/ui-shared/notice"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, within } from "storybook/test"

import { Button } from "../button"
import { Card } from "../card"
import { Icon } from "../icon"
import { Typography } from "../typography"
import { Notice, NOTICE_BACKGROUND_CLASSES } from "./notice"

const meta: Meta<typeof Notice> = {
  title: "Components/Notice",
  component: Notice,
  parameters: { layout: "padded" },
  args: {
    variant: "success",
    title: "Leave request submitted",
    description: "Your manager will review it within 2 working days.",
  },
  argTypes: {
    variant: { control: "select", options: NOTICE_VARIANTS },
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof Notice>

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const notice = within(canvasElement).getByRole("status")
    await expect(notice).toHaveClass(NOTICE_BACKGROUND_CLASSES.success)
    await expect(notice).toHaveTextContent("Success: Leave request submitted")
  },
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Notice
        variant="success"
        title="Leave request submitted"
        description="Your manager will review it within 2 working days."
      />
      <Notice
        variant="warning"
        title="Attendance not marked"
        description="You haven't punched in for Monday and Tuesday. Regularize before payroll closes on the 25th."
      />
      <Notice
        variant="danger"
        title="Payroll sync failed"
        description="We couldn't reach the bank. No salaries were sent; try again in a few minutes."
      />
      <Notice
        variant="info"
        title="Holiday calendar updated"
        description="Diwali (12 Nov) has been added as a company holiday."
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByRole("status")).toHaveLength(2)
    await expect(canvas.getAllByRole("alert")).toHaveLength(2)
    for (const variant of NOTICE_VARIANTS) {
      await expect(
        canvasElement.querySelector(`.${NOTICE_BACKGROUND_CLASSES[variant]}`)
      ).not.toBeNull()
    }
  },
}

export const DescriptionOnly: Story = {
  name: "Description only (inline)",
  render: () => (
    <div className="flex flex-col gap-3">
      <Notice
        variant="info"
        description="Payslips for October publish on 1 Nov."
      />
      <Notice
        variant="warning"
        description="You're viewing last month's roster. Edits are disabled."
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Info: Payslips for October publish on 1 Nov."
    )
  },
}

const retry = fn()

export const WithAction: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Notice
        variant="warning"
        title="Probation review due"
        description="Aarav Sharma's probation ends in 3 days. Confirm or extend it before then."
        action={
          <Button size="sm" variant="secondary">
            Start review
          </Button>
        }
      />
      <Notice
        variant="danger"
        title="Couldn't load attendance"
        description="Check your connection and try again."
        action={
          <Button size="sm" variant="secondary" onClick={retry}>
            Retry
          </Button>
        }
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }))
    await expect(retry).toHaveBeenCalledOnce()
  },
}

function DismissibleDemo() {
  const [open, setOpen] = React.useState(true)

  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show notice again
      </Button>
    )
  }

  return (
    <Notice
      variant="info"
      title="New: apply for comp-off from the app"
      description="Worked on a weekend? Request a comp-off from Leave › Apply."
      dismissible
      onDismiss={() => setOpen(false)}
    />
  )
}

export const Dismissible: Story = {
  render: () => <DismissibleDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }))
    await expect(canvas.queryByRole("status")).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Show notice again" })
    )
    await expect(canvas.getByRole("status")).toBeVisible()
  },
}

export const IconOptions: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Notice
        variant="info"
        icon={
          <Icon
            name="CalendarCheck"
            size="sm"
            color="status-upcoming"
            className="shrink-0"
            aria-hidden
          />
        }
        title="Shift changed"
        description="From next Monday your shift is 10:00 – 19:00."
      />
      <Notice
        variant="success"
        icon={false}
        description="Saved. No icon, for dense tables and side panels."
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const custom = canvas.getByText("Shift changed").closest("[role=status]")
    const none = canvas.getByText(/No icon/).closest("[role=status]")
    await expect(custom?.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true"
    )
    await expect(canvas.queryByTestId("notice-icon")).toBeNull()
    await expect(none?.querySelector("svg")).toBeNull()
  },
}

export const InContext: Story = {
  name: "In a form",
  render: () => (
    <Card padding="lg">
      <Card.Header>
        <Card.Title>Apply for leave</Card.Title>
        <Card.Description>Casual leave · 4 days left</Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        <Notice
          variant="warning"
          title="2 fields need attention"
          description="Pick an end date and add a reason before you submit."
        />
        <Typography variant="body-14" color="text-muted">
          The form fields go here.
        </Typography>
      </Card.Content>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toHaveTextContent(
      "Warning: 2 fields need attention"
    )
  },
}

export const LongContent: Story = {
  render: () => (
    <div className="max-w-xs">
      <Notice
        variant="danger"
        title="Bulk import stopped at row 148 of 312"
        description="Employee code EMP-00148-BLR is already assigned to someone else. Fix the file and import the remaining rows again; the first 147 were saved."
        dismissible
        onDismiss={() => {}}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const notice = within(canvasElement).getByRole("alert")
    await expect(notice.scrollWidth).toBeLessThanOrEqual(notice.clientWidth)
  },
}

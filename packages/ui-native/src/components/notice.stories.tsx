import { NOTICE_VARIANTS } from "@krew/ui-shared/notice"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Button } from "./button"
import { Card } from "./card"
import { Icon } from "./icon"
import { Notice } from "./notice"
import { Typography } from "./typography"

const meta: Meta<typeof Notice> = {
  title: "Components/Notice",
  component: Notice,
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
      <View className="flex-1 bg-bg p-4">
        <Story />
      </View>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof Notice>

function Section({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <View className="mb-6 gap-3">
      <Typography variant="caption-12-medium" color="text-muted">
        {label}
      </Typography>
      {children}
    </View>
  )
}

export const Playground: Story = {}

export const Variants: Story = {
  render: () => (
    <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 40 }}>
      <Notice
        variant="success"
        title="Punched in at 09:42"
        description="Have a good day. Your shift ends at 18:30."
      />
      <Notice
        variant="warning"
        title="Attendance not marked"
        description="You missed punch-in on Monday and Tuesday. Regularize before payroll closes on the 25th."
      />
      <Notice
        variant="danger"
        title="Couldn't submit leave"
        description="Your casual leave balance is 0. Pick another leave type."
      />
      <Notice
        variant="info"
        title="Holiday calendar updated"
        description="Diwali (12 Nov) is now a company holiday."
      />
    </ScrollView>
  ),
}

export const DescriptionOnly: Story = {
  name: "Description only (inline)",
  render: () => (
    <View className="gap-3">
      <Notice
        variant="info"
        description="Payslips for October publish on 1 Nov."
      />
      <Notice
        variant="warning"
        description="You're offline. Punches are saved and sync when you reconnect."
      />
    </View>
  ),
}

export const WithAction: Story = {
  render: () => (
    <View className="gap-3">
      <Notice
        variant="warning"
        title="Regularize Monday"
        description="Add the reason for your missed punch-in."
        action={
          <Button variant="secondary" size="sm">
            <Button.Label>Regularize</Button.Label>
          </Button>
        }
      />
      <Notice
        variant="danger"
        title="Couldn't load your team"
        description="Check your connection and try again."
        action={
          <Button variant="secondary" size="sm">
            <Button.Label>Retry</Button.Label>
          </Button>
        }
      />
    </View>
  ),
}

function DismissibleScreen() {
  const [open, setOpen] = React.useState(true)

  return (
    <View className="gap-3">
      {open ? (
        <Notice
          variant="info"
          title="New: comp-off requests"
          description="Worked on a weekend? Apply for comp-off from Leave."
          dismissible
          onDismiss={() => setOpen(false)}
        />
      ) : (
        <Button variant="secondary" onPress={() => setOpen(true)}>
          <Button.Label>Show notice again</Button.Label>
        </Button>
      )}
    </View>
  )
}

export const Dismissible: Story = {
  render: () => <DismissibleScreen />,
}

export const IconOptions: Story = {
  render: () => (
    <View className="gap-3">
      <Notice
        variant="info"
        icon={<Icon name="CalendarCheck" size="sm" color="status-upcoming" />}
        title="Shift changed"
        description="From next Monday your shift is 10:00 – 19:00."
      />
      <Notice
        variant="success"
        icon={false}
        description="Saved. No icon, for dense lists."
      />
    </View>
  ),
}

export const OnAScreen: Story = {
  name: "On a screen",
  render: () => (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Section label="Top of a form">
        <Card>
          <Card.Content className="gap-4">
            <Typography variant="heading-20" color="text">
              Apply for leave
            </Typography>
            <Notice
              variant="warning"
              title="2 fields need attention"
              description="Pick an end date and add a reason."
            />
            <Typography variant="body-14" color="text-muted">
              The form fields go here.
            </Typography>
          </Card.Content>
        </Card>
      </Section>
      <Section label="Long copy wraps, never truncates">
        <Notice
          variant="danger"
          title="Bulk import stopped at row 148 of 312"
          description="Employee code EMP-00148-BLR is already assigned. Fix the file and import the remaining rows again; the first 147 were saved."
          dismissible
          onDismiss={() => {}}
        />
      </Section>
    </ScrollView>
  ),
}

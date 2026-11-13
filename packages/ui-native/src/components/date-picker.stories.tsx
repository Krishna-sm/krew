import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { DatePicker, type DatePickerProps } from "./date-picker"
import { Field } from "./field"
import { Typography } from "./typography"

const TODAY = "2024-12-07"

const isWeekend = (iso: string) => {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay()
  return day === 0 || day === 6
}

function LeaveDate({
  label = "Leave date",
  description,
  error,
  hint,
  ...props
}: DatePickerProps & {
  label?: string
  description?: string
  error?: string
  hint?: string
}) {
  const [value, setValue] = React.useState(props.defaultValue ?? null)
  return (
    <View className="gap-2">
      <Field invalid={Boolean(error)} disabled={props.disabled}>
        <Field.Label>{label}</Field.Label>
        <DatePicker
          today={TODAY}
          {...props}
          value={value}
          onValueChange={setValue}
        />
        {description ? (
          <Field.Description>{description}</Field.Description>
        ) : null}
        {error ? <Field.Error>{error}</Field.Error> : null}
      </Field>
      <Typography variant="caption-12" color="text-muted">
        {`Saved value: ${value ?? "none"}`}
      </Typography>
      {hint ? (
        <Typography variant="caption-12" color="text-muted">
          {hint}
        </Typography>
      ) : null}
    </View>
  )
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="gap-6 p-4">
      {children}
    </ScrollView>
  )
}

const meta = {
  title: "Components/DatePicker",
  component: DatePicker,
  args: { today: TODAY, weekStartsOn: 1, accessibilityLabel: "Leave date" },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Screen>
      <DatePicker {...args} />
    </Screen>
  ),
}

export const States: Story = {
  render: () => (
    <Screen>
      <LeaveDate label="Empty" description="The first day you are away." />
      <LeaveDate label="With value" defaultValue="2024-12-19" />
      <LeaveDate label="Disabled" defaultValue="2024-12-19" disabled />
      <LeaveDate label="With an error" error="Pick a date after today." />
    </Screen>
  ),
}

export const TodayAndSelection: Story = {
  render: () => (
    <Screen>
      <LeaveDate label="Today selected" defaultValue={TODAY} />
      <LeaveDate
        label="Today not visible"
        defaultValue="2025-03-14"
        hint="Opens on March 2025; today (7 Dec 2024) is not in the grid."
      />
      <LeaveDate
        label="Selected day in another month"
        defaultValue="2025-01-02"
        hint="Open it and tap ‹: 2 January shows selected in December's last row."
      />
    </Screen>
  ),
}

export const Limits: Story = {
  render: () => (
    <Screen>
      <LeaveDate
        label="Between 2 Dec 2024 and 20 Jan 2025"
        defaultValue="2024-12-10"
        min="2024-12-02"
        max="2025-01-20"
        hint="‹ is disabled in December and › in January. In the month and year views, everything outside the range is disabled."
      />
      <LeaveDate label="Weekends off" isDateDisabled={isWeekend} />
    </Screen>
  ),
}

export const MonthAndYearViews: Story = {
  render: () => (
    <Screen>
      <LeaveDate
        defaultValue="2024-12-19"
        hint="Tap “December” for the month view. Tap “2024” for the year view (2014 – 2034); ‹ and › page by 21 years."
      />
    </Screen>
  ),
}

export const Swipe: Story = {
  render: () => (
    <Screen>
      <LeaveDate
        defaultValue="2024-12-19"
        hint="Open it and swipe the days left or right to change month. A vertical drag still moves the sheet."
      />
    </Screen>
  ),
}

export const MonthShapes: Story = {
  render: () => (
    <Screen>
      <LeaveDate
        label="Six-week month (March 2024)"
        defaultValue="2024-03-31"
      />
      <LeaveDate label="Leap-year February" defaultValue="2024-02-29" />
    </Screen>
  ),
}

export const WeekStart: Story = {
  render: () => (
    <Screen>
      <LeaveDate label="Monday first" defaultValue="2024-12-19" />
      <LeaveDate
        label="Sunday first"
        defaultValue="2024-12-19"
        weekStartsOn={0}
      />
    </Screen>
  ),
}

export const DiscardVersusSave: Story = {
  render: () => (
    <Screen>
      <LeaveDate
        defaultValue="2024-12-02"
        hint="Pick another day, then close with ✕, the backdrop or a swipe down: the saved value stays. Pick again and tap Save: it changes."
      />
    </Screen>
  ),
}

function DocumentationScreen() {
  const rules = [
    [
      "Put it in a Field so the label and error are read out",
      "Use a bare DatePicker without accessibilityLabel",
    ],
    [
      "Use min, max and isDateDisabled for dates that can't be picked",
      "Accept any date and reject it after Save",
    ],
    ["Pass YYYY-MM-DD strings", "Pass a Date or a timestamp with a time"],
    [
      "Set weekStartsOn to match the user's week",
      "Assume every week starts on Sunday",
    ],
  ]

  return (
    <Screen>
      <Typography variant="display-28" color="text">
        DatePicker
      </Typography>
      <Typography variant="body-14" color="text-muted">
        Picks one date in a bottom sheet. Nothing changes until Save; closing
        discards the pick. Selected days are filled with brand-strong, today has
        a brand ring, and days outside min, max or isDateDisabled are muted and
        struck through.
      </Typography>
      <View className="overflow-hidden rounded-card border border-border">
        <View className="flex-row bg-surface">
          <Typography
            variant="body-14-medium"
            color="status-approved"
            className="flex-1 p-3"
          >
            Do
          </Typography>
          <Typography
            variant="body-14-medium"
            color="status-rejected"
            className="flex-1 p-3"
          >
            Don&apos;t
          </Typography>
        </View>
        {rules.map(([good, bad]) => (
          <View key={good} className="flex-row border-t border-border">
            <Typography
              variant="caption-12"
              color="text"
              className="flex-1 p-3"
            >
              {good}
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="flex-1 p-3"
            >
              {bad}
            </Typography>
          </View>
        ))}
      </View>
    </Screen>
  )
}

export const Documentation: Story = {
  render: () => <DocumentationScreen />,
}

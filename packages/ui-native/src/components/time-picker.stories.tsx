import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Field } from "./field"
import { TimePicker, type TimePickerProps } from "./time-picker"
import { Typography } from "./typography"

function ShiftTime({
  label = "Shift start",
  description,
  error,
  hint,
  ...props
}: TimePickerProps & {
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
        <TimePicker {...props} value={value} onValueChange={setValue} />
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
  title: "Components/TimePicker",
  component: TimePicker,
  args: { accessibilityLabel: "Shift start" },
} satisfies Meta<typeof TimePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Screen>
      <TimePicker {...args} />
    </Screen>
  ),
}

export const States: Story = {
  render: () => (
    <Screen>
      <ShiftTime label="Empty" description="When you clock in." />
      <ShiftTime label="With value" defaultValue="09:30" />
      <ShiftTime label="Disabled" defaultValue="09:30" disabled />
      <ShiftTime
        label="With an error"
        defaultValue="07:15"
        error="Shifts start at 08:00 or later."
      />
    </Screen>
  ),
}

export const MinuteSteps: Story = {
  render: () => (
    <Screen>
      <ShiftTime label="Every minute" defaultValue="09:07" />
      <ShiftTime label="Every 5 minutes" defaultValue="09:05" minuteStep={5} />
      <ShiftTime
        label="Every 15 minutes"
        defaultValue="09:07"
        minuteStep={15}
        hint="09:07 opens at 09:00: the wheels snap down to the step."
      />
    </Screen>
  ),
}

export const OfficeHours: Story = {
  render: () => (
    <Screen>
      <ShiftTime
        label="Between 09:00 and 18:00"
        min="09:00"
        max="18:00"
        minuteStep={15}
        hint="Hours before 9 AM and after 6 PM are muted and struck through. Spin to one and the wheels settle on the nearest time inside."
      />
    </Screen>
  ),
}

export const MidnightAndNoon: Story = {
  render: () => (
    <Screen>
      <ShiftTime label="Midnight" defaultValue="00:00" hint="12:00 AM" />
      <ShiftTime label="Noon" defaultValue="12:00" hint="12:00 PM" />
    </Screen>
  ),
}

export const Looping: Story = {
  render: () => (
    <Screen>
      <ShiftTime
        defaultValue="10:59"
        hint="Open it and swipe the minutes up one row: 59 loops to 00. The hours loop from 12 to 11 too. AM/PM stops at both ends."
      />
    </Screen>
  ),
}

export const TapAndScreenReader: Story = {
  render: () => (
    <Screen>
      <ShiftTime
        defaultValue="14:30"
        hint="Tap a row above or below the centre to scroll it in. With VoiceOver or TalkBack, swipe up or down on a column to step it."
      />
    </Screen>
  ),
}

export const DiscardVersusSave: Story = {
  render: () => (
    <Screen>
      <ShiftTime
        defaultValue="09:00"
        hint="Spin to another time, then close with ✕, the backdrop or a swipe down: the saved value stays. Spin again and tap Save: it changes."
      />
    </Screen>
  ),
}

function DocumentationScreen() {
  const rules = [
    [
      "Put it in a Field so the label and error are read out",
      "Use a bare TimePicker without accessibilityLabel",
    ],
    [
      "Use min and max for the hours that can be picked",
      "Accept any time and reject it after Save",
    ],
    ["Pass 24-hour HH:mm strings", "Pass 12-hour text like 9:30 PM"],
    [
      "Use minuteStep when only 5 or 15 minute slots make sense",
      "Make people scroll through 60 minutes for a 15-minute slot",
    ],
  ]

  return (
    <Screen>
      <Typography variant="display-28" color="text">
        TimePicker
      </Typography>
      <Typography variant="body-14" color="text-muted">
        Picks one time on hour, minute and AM/PM wheels in a bottom sheet.
        Nothing changes until Save; closing discards the pick. The centred row
        is the selection. Times outside min and max are muted and struck
        through. Switch the device to dark mode to check the dark theme.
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

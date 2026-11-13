import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { RadioGroup } from "./radio-group"
import { Typography } from "./typography"

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

function RadioGroupDocumentationScreen() {
  const [selectedShift, setSelectedShift] = React.useState("full-day")
  const [leaveType, setLeaveType] = React.useState("casual")

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Header & Introduction */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          RadioGroup Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 11: Form Inputs &amp;
          Selectors. Compound single-selection primitive supporting vertical and
          horizontal layouts, 44px touch targets, and full design token theming.
        </Typography>
      </View>

      {/* Core Principles */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Core Principles
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              1. Composable Structure
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Compose RadioGroup with RadioGroup.Item, RadioGroup.Indicator, and
              RadioGroup.Label.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. 44px Minimum Touch Area
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Built-in hitSlop={12} meets accessibility criteria for touch
              targets on mobile viewports.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. Zero Hardcoded Colors
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Selected state renders bg-brand-strong with an 8px circular bullet
              in bg-surface (dark: bg-bg).
            </Typography>
          </View>
        </View>
      </View>

      {/* Selection Matrix */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Interactive Selection Matrix
          </Typography>
        </View>

        <View className="rounded-card border border-border bg-surface p-4">
          <Typography variant="subhead-16" color="text" className="mb-3">
            Shift Duration
          </Typography>
          <RadioGroup value={selectedShift} onValueChange={setSelectedShift}>
            <RadioGroup.Item value="full-day">
              <RadioGroup.Indicator />
              <RadioGroup.Label>Full Day (8 Hours)</RadioGroup.Label>
            </RadioGroup.Item>
            <RadioGroup.Item value="first-half">
              <RadioGroup.Indicator />
              <RadioGroup.Label>
                First Half (09:00 AM – 01:00 PM)
              </RadioGroup.Label>
            </RadioGroup.Item>
            <RadioGroup.Item value="second-half">
              <RadioGroup.Indicator />
              <RadioGroup.Label>
                Second Half (02:00 PM – 06:00 PM)
              </RadioGroup.Label>
            </RadioGroup.Item>
            <RadioGroup.Item value="night-shift" disabled>
              <RadioGroup.Indicator />
              <RadioGroup.Label>Night Shift (Locked)</RadioGroup.Label>
            </RadioGroup.Item>
          </RadioGroup>
        </View>
      </View>

      {/* Leave Category Workflow */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Leave Request Type
          </Typography>
        </View>

        <View className="rounded-card border border-border bg-surface p-4">
          <RadioGroup value={leaveType} onValueChange={setLeaveType}>
            <View className="gap-3">
              <RadioGroup.Item
                value="casual"
                className="rounded-button border border-border p-3"
              >
                <RadioGroup.Indicator />
                <View>
                  <RadioGroup.Label>Casual Leave (CL)</RadioGroup.Label>
                  <Typography variant="caption-12" color="text-muted">
                    Balance: 8 days remaining
                  </Typography>
                </View>
              </RadioGroup.Item>

              <RadioGroup.Item
                value="sick"
                className="rounded-button border border-border p-3"
              >
                <RadioGroup.Indicator />
                <View>
                  <RadioGroup.Label>Sick Leave (SL)</RadioGroup.Label>
                  <Typography variant="caption-12" color="text-muted">
                    Balance: 12 days remaining
                  </Typography>
                </View>
              </RadioGroup.Item>

              <RadioGroup.Item
                value="earned"
                className="rounded-button border border-border p-3"
              >
                <RadioGroup.Indicator />
                <View>
                  <RadioGroup.Label>Earned Leave (EL)</RadioGroup.Label>
                  <Typography variant="caption-12" color="text-muted">
                    Balance: 15 days remaining
                  </Typography>
                </View>
              </RadioGroup.Item>
            </View>
          </RadioGroup>
        </View>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <RadioGroupDocumentationScreen />,
}

export const AllStates: Story = {
  render: () => (
    <View className="flex-1 gap-6 bg-bg p-4">
      <View>
        <Typography
          variant="body-14-medium"
          color="text-muted"
          className="mb-2"
        >
          Vertical Layout
        </Typography>
        <RadioGroup defaultValue="opt1">
          <RadioGroup.Item value="opt1">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Active Option 1</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="opt2">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Active Option 2</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="opt3" disabled>
            <RadioGroup.Indicator />
            <RadioGroup.Label>Disabled Option 3</RadioGroup.Label>
          </RadioGroup.Item>
        </RadioGroup>
      </View>

      <View>
        <Typography
          variant="body-14-medium"
          color="text-muted"
          className="mb-2"
        >
          Horizontal Layout
        </Typography>
        <RadioGroup defaultValue="a" orientation="horizontal">
          <RadioGroup.Item value="a">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Option A</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="b">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Option B</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="c">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Option C</RadioGroup.Label>
          </RadioGroup.Item>
        </RadioGroup>
      </View>
    </View>
  ),
}

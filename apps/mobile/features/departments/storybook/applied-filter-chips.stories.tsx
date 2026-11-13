import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { AppliedFilterChips } from "../components/applied-filter-chips"

const meta = {
  title: "Features/Departments/AppliedFilterChips",
  component: AppliedFilterChips,
  args: {
    items: [
      {
        key: "status",
        category: "Status",
        values: ["Archived"],
        onRemove: createStorybookAction("onRemoveStatus"),
      },
    ],
    onClearAll: createStorybookAction("onClearAll"),
  },
} satisfies Meta<typeof AppliedFilterChips>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args: React.ComponentProps<typeof AppliedFilterChips>) => (
    <View className="flex-1 justify-center bg-bg p-4">
      <AppliedFilterChips {...args} />
    </View>
  ),
}

export const Empty: Story = {
  render: (args: React.ComponentProps<typeof AppliedFilterChips>) => (
    <View className="flex-1 justify-center bg-bg p-4">
      <AppliedFilterChips {...args} items={[]} />
    </View>
  ),
}

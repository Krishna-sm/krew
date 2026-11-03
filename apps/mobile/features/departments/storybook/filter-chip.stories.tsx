import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"
import { FilterChip } from "../components/filter-chip"

const meta = {
  title: "Features/Departments/FilterChip",
  component: FilterChip,
  args: {
    label: "Archived",
    selected: false,
    onPress: createStorybookAction("onPress"),
  },
  decorators: [
    (Story) => (
      <View className="flex-1 items-center justify-center p-6 bg-bg">
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof FilterChip>

export default meta
type Story = StoryObj<typeof meta>

export const Unselected: Story = {
  args: {
    selected: false,
  },
}

export const Selected: Story = {
  args: {
    selected: true,
  },
}

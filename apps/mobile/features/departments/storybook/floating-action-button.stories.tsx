import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"
import { FloatingActionButton } from "../components/floating-action-button"

const meta = {
  title: "Features/Departments/FloatingActionButton",
  component: FloatingActionButton,
  args: {
    accessibilityLabel: "Add Department",
    onPress: createStorybookAction("onPress"),
  },
  decorators: [
    (Story) => (
      <View className="flex-1 items-center justify-center p-6 bg-bg">
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof FloatingActionButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

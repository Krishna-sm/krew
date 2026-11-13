import { EMPTY_STATE_MEDIA } from "@krew/ui-shared/empty-state"
import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { EmptyState } from "./empty-state"

const meta: Meta<typeof EmptyState> = {
  title: "Components/EmptyState",
  component: EmptyState,
  args: {
    media: "not-found",
    title: "Page not found",
    description: "The resource you are looking for does not exist.",
    action: {
      children: "Go Home",
      variant: "primary",
    },
    variant: "card",
  },
  argTypes: {
    media: {
      control: "select",
      options: EMPTY_STATE_MEDIA,
    },
    variant: {
      control: "inline-radio",
      options: ["card", "transparent"],
    },
  },
  decorators: [
    (Story) => (
      <View className="flex-1 justify-center bg-bg p-4">
        <Story />
      </View>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof EmptyState>

export const Default: Story = {}

export const Transparent: Story = {
  args: {
    variant: "transparent",
    media: "not-found",
    title: "Department not found",
    description: "The department does not exist in the company directory.",
    action: {
      children: "Back to Departments",
      variant: "primary",
    },
  },
}

export const ErrorState: Story = {
  args: {
    media: "error",
    title: "Couldn't load items",
    description: "Check your connection and try again.",
    action: {
      children: "Retry",
      variant: "secondary",
    },
  },
}

import type { Meta, StoryObj } from "@storybook/react-native"

import { AppLoadingSkeleton } from "../components/app-loading-skeleton"

const meta = {
  title: "Features/Home/AppLoadingSkeleton",
  component: AppLoadingSkeleton,
} satisfies Meta<typeof AppLoadingSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoHeader: Story = {
  args: {
    showHeader: false,
  },
}

export const PunchCardOnly: Story = {
  args: {
    showQuickActions: false,
    showUpcomingLeaves: false,
    showUpcomingBirthdays: false,
  },
}

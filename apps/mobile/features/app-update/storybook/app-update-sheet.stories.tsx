import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { AppUpdateSheet } from "../components/app-update-sheet"

const meta = {
  title: "Features/App update",
  component: AppUpdateSheet,
  args: {
    onUpdate: createStorybookAction("Update tapped"),
    onLater: createStorybookAction("Later tapped"),
  },
} satisfies Meta<typeof AppUpdateSheet>

export default meta
type Story = StoryObj<typeof meta>

export const UpdateAvailable: Story = {
  args: {
    update: {
      version: "1.3.0",
      buildNumber: 43,
      updateUrl: "https://appdistribution.firebase.google.com/testerapps/abc",
    },
  },
}

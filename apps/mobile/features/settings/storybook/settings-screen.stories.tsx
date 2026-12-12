import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { SettingsScreen } from "../components/settings-screen"

const meta = {
  title: "Features/Settings",
  component: SettingsScreen,
} satisfies Meta<typeof SettingsScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    userName: "Alex Johnson",
    userPhone: "+91 98765 43210",
    themeLabel: "Krew Green · System",
    onThemePress: createStorybookAction("Appearance tapped"),
    onSignOut: createStorybookAction("Sign Out tapped"),
  },
}

import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { RolesScreen } from "../components/roles-screen"

const meta = {
  title: "Features/Roles/RolesScreen",
  component: RolesScreen,
  args: {
    onCreatePress: createStorybookAction("onCreatePress"),
    onRolePress: createStorybookAction("onRolePress"),
    onEditPress: createStorybookAction("onEditPress"),
    onDeletePress: createStorybookAction("onDeletePress"),
  },
} satisfies Meta<typeof RolesScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

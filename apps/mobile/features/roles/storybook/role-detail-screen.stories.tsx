import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { RoleDetailScreen } from "../components/role-detail-screen"

const meta = {
  title: "Features/Roles/RoleDetailScreen",
  component: RoleDetailScreen,
  args: {
    roleId: "role-1",
    onBackPress: createStorybookAction("onBackPress"),
    onEditPress: createStorybookAction("onEditPress"),
    onDeletePress: createStorybookAction("onDeletePress"),
  },
} satisfies Meta<typeof RoleDetailScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

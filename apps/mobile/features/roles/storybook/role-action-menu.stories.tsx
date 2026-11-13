import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { RoleActionMenu } from "../components/role-action-menu"
import type { RoleSummaryResponse } from "../types"

const mockRole: RoleSummaryResponse = {
  id: "role-1",
  name: "Custom Role",
  locked: false,
  memberCount: 3,
}

const meta = {
  title: "Features/Roles/RoleActionMenu",
  component: RoleActionMenu,
  args: {
    role: mockRole,
    onEditPress: createStorybookAction("onEditPress"),
    onDeletePress: createStorybookAction("onDeletePress"),
  },
} satisfies Meta<typeof RoleActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <RoleActionMenu {...args} />
    </View>
  ),
}

import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DeleteRoleAlert } from "../components/delete-role-alert"

const meta = {
  title: "Features/Roles/DeleteRoleAlert",
  component: DeleteRoleAlert,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    role: {
      id: "role-1",
      name: "HR Specialist",
      locked: false,
      memberCount: 0,
    },
    onConfirm: createStorybookAction("onConfirm"),
  },
} satisfies Meta<typeof DeleteRoleAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

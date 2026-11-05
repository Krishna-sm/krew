import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import type { Meta, StoryObj } from "@storybook/react-native"
import { RoleActionSheet } from "../components/role-action-sheet"

const meta = {
  title: "Features/Roles/RoleActionSheet",
  component: RoleActionSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    role: {
      id: "role-1",
      name: "HR Specialist",
      locked: false,
      memberCount: 3,
    },
    onEditPress: createStorybookAction("onEditPress"),
    onDeletePress: createStorybookAction("onDeletePress"),
  },
} satisfies Meta<typeof RoleActionSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

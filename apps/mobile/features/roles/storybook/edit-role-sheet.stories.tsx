import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { EditRoleSheet } from "../components/edit-role-sheet"

const meta = {
  title: "Features/Roles/EditRoleSheet",
  component: EditRoleSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    role: {
      id: "role-1",
      name: "HR Specialist",
      locked: false,
      memberCount: 3,
    },
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof EditRoleSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

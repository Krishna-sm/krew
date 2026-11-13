import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { CreateRoleSheet } from "../components/create-role-sheet"

const meta = {
  title: "Features/Roles/CreateRoleSheet",
  component: CreateRoleSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof CreateRoleSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

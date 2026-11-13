import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { ReviewChangesSheet } from "../components/review-changes-sheet"

const meta = {
  title: "Features/Roles/ReviewChangesSheet",
  component: ReviewChangesSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    changedCells: [
      {
        roleId: "role-1",
        roleName: "HR Specialist",
        resource: "departments",
        action: "create",
        fromScopes: [],
        toScopes: ["all"],
      },
      {
        roleId: "role-1",
        roleName: "HR Specialist",
        resource: "departments",
        action: "archive",
        fromScopes: ["all"],
        toScopes: [],
      },
    ],
    onConfirmApply: createStorybookAction("onConfirmApply"),
  },
} satisfies Meta<typeof ReviewChangesSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DeleteDesignationAlert } from "../components/delete-designation-alert"

const meta = {
  title: "Features/Designations/DeleteDesignationAlert",
  component: DeleteDesignationAlert,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    designation: {
      id: "desig-1",
      name: "Software Engineer",
      description: "Core engineering role",
      departmentId: null,
      headcount: 0,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: null,
      remark: null,
    },
  },
} satisfies Meta<typeof DeleteDesignationAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

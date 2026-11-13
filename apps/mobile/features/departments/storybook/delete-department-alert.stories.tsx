import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DeleteDepartmentAlert } from "../components/delete-department-alert"

const meta = {
  title: "Features/Departments/DeleteDepartmentAlert",
  component: DeleteDepartmentAlert,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    department: {
      id: "dept-1",
      name: "Engineering",
      code: "ENG",
      slug: "engineering",
      description: "Software engineering team",
      leadId: null,
      lead: null,
      memberCount: 0,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: null,
      remark: null,
    },
  },
} satisfies Meta<typeof DeleteDepartmentAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

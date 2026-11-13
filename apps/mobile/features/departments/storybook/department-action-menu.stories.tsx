import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DepartmentActionMenu } from "../components/department-action-menu"
import type { DepartmentSummaryResponse } from "../types"

const mockDepartment: DepartmentSummaryResponse = {
  id: "dept-1",
  name: "Product Design",
  code: "DES",
  slug: "product-design",
  description: "User experience and brand design",
  lead: null,
  leadId: null,
  memberCount: 6,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const meta = {
  title: "Features/Departments/DepartmentActionMenu",
  component: DepartmentActionMenu,
  args: {
    department: mockDepartment,
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
  },
} satisfies Meta<typeof DepartmentActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <DepartmentActionMenu {...args} />
    </View>
  ),
}

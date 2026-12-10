import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { EmployeeActionMenu } from "../components/employee-action-menu"
import type { EmployeeSummaryResponse } from "../types"

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-1",
  name: "Sarah Connor",
  email: "sarah@skynet.test",
  phoneNumber: "+919876543210",
  image: null,
  departmentId: "dept-1",
  department: "Security",
  designation: "Chief Officer",
  role: "admin",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "active",
  createdAt: "2026-01-01T00:00:00.000Z",
  archivedAt: null,
}

const meta = {
  title: "Features/Employees/EmployeeActionMenu",
  component: EmployeeActionMenu,
  args: {
    employee: mockEmployee,
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
  },
} satisfies Meta<typeof EmployeeActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <EmployeeActionMenu {...args} />
    </View>
  ),
}

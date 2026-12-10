import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { EmployeeCard } from "../components/employee-card"
import type { EmployeeSummaryResponse } from "../types"

const mockActiveEmployee: EmployeeSummaryResponse = {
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

const mockArchivedEmployee: EmployeeSummaryResponse = {
  ...mockActiveEmployee,
  id: "emp-2",
  name: "John Connor",
  status: "archived",
  archivedAt: "2026-02-01T00:00:00.000Z",
}

const meta = {
  title: "Features/Employees/EmployeeCard",
  component: EmployeeCard,
  args: {
    employee: mockActiveEmployee,
    onPress: createStorybookAction("onPress"),
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
    onRestorePress: createStorybookAction("onRestorePress"),
  },
} satisfies Meta<typeof EmployeeCard>

export default meta
type Story = StoryObj<typeof meta>

export const Active: Story = {
  render: (args) => (
    <View className="flex-1 justify-center bg-bg p-4">
      <EmployeeCard {...args} />
    </View>
  ),
}

export const Archived: Story = {
  render: (args) => (
    <View className="flex-1 justify-center bg-bg p-4">
      <EmployeeCard {...args} employee={mockArchivedEmployee} />
    </View>
  ),
}

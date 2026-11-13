import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { EmployeeDetailScreen } from "../components/employee-detail-screen"

const meta = {
  title: "Features/Employees/EmployeeDetailScreen",
  component: EmployeeDetailScreen,
  args: {
    employeeId: "emp-mock-1",
    onBackPress: createStorybookAction("onBackPress"),
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
    onRestorePress: createStorybookAction("onRestorePress"),
  },
} satisfies Meta<typeof EmployeeDetailScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <View className="flex-1 bg-bg">
      <EmployeeDetailScreen {...args} />
    </View>
  ),
}

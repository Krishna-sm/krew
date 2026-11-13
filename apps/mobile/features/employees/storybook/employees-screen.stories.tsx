import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { EmployeesScreen } from "../components/employees-screen"

const meta = {
  title: "Features/Employees/EmployeesScreen",
  component: EmployeesScreen,
  args: {
    onCreatePress: createStorybookAction("onCreatePress"),
    onEmployeePress: createStorybookAction("onEmployeePress"),
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
    onRestorePress: createStorybookAction("onRestorePress"),
  },
} satisfies Meta<typeof EmployeesScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <View className="flex-1 bg-bg">
      <EmployeesScreen {...args} />
    </View>
  ),
}

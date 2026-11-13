import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DepartmentsScreen } from "../components/departments-screen"

const meta = {
  title: "Features/Departments/DepartmentsScreen",
  component: DepartmentsScreen,
  args: {
    onCreatePress: createStorybookAction("onCreatePress"),
    onDepartmentPress: createStorybookAction("onDepartmentPress"),
  },
} satisfies Meta<typeof DepartmentsScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

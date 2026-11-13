import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DesignationActionMenu } from "../components/designation-action-menu"

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-1",
  name: "Senior Software Engineer",
  description: "Core architecture",
  departmentId: null,
  headcount: 5,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const meta = {
  title: "Features/Designations/DesignationActionMenu",
  component: DesignationActionMenu,
  args: {
    designation: mockDesignation,
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
  },
} satisfies Meta<typeof DesignationActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <DesignationActionMenu {...args} />
    </View>
  ),
}

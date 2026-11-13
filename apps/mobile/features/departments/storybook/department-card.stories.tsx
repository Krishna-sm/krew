import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DepartmentCard } from "../components/department-card"
import type { DepartmentSummaryResponse } from "../types"

const mockActiveDept: DepartmentSummaryResponse = {
  id: "dept-1",
  name: "Engineering",
  code: "ENG",
  slug: "engineering",
  description: "Software engineering team",
  leadId: "user-1",
  lead: {
    id: "user-1",
    name: "Alice Smith",
    email: "alice@krew.dev",
    image: null,
  },
  memberCount: 14,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockArchivedDept: DepartmentSummaryResponse = {
  id: "dept-2",
  name: "Legacy Operations",
  code: "LEG-OPS",
  slug: "legacy-operations",
  description: "Merged with engineering operations",
  leadId: null,
  lead: null,
  memberCount: 0,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: "2026-01-15T00:00:00.000Z",
  remark: "Restructured",
}

const meta = {
  title: "Features/Departments/DepartmentCard",
  component: DepartmentCard,
  args: {
    department: mockActiveDept,
    onPress: createStorybookAction("onPress"),
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
    onRestorePress: createStorybookAction("onRestorePress"),
  },
} satisfies Meta<typeof DepartmentCard>

export default meta
type Story = StoryObj<typeof meta>

export const Active: Story = {
  render: (args: React.ComponentProps<typeof DepartmentCard>) => (
    <View className="flex-1 justify-center bg-bg p-4">
      <DepartmentCard {...args} />
    </View>
  ),
}

export const Archived: Story = {
  render: (args: React.ComponentProps<typeof DepartmentCard>) => (
    <View className="flex-1 justify-center bg-bg p-4">
      <DepartmentCard {...args} department={mockArchivedDept} />
    </View>
  ),
}

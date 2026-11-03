import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"
import { ArchiveDepartmentSheet } from "../components/archive-department-sheet"
import type { DepartmentSummaryResponse } from "../types"

const mockEmptyDepartment: DepartmentSummaryResponse = {
  id: "dept-empty",
  name: "Legacy Support",
  code: "LEG",
  slug: "legacy-support",
  description: "Archived legacy support",
  lead: null,
  leadId: null,
  memberCount: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockDepartmentWithMembers: DepartmentSummaryResponse = {
  id: "dept-members",
  name: "Marketing",
  code: "MKT",
  slug: "marketing",
  description: "Growth and brand marketing",
  lead: null,
  leadId: null,
  memberCount: 8,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const meta = {
  title: "Features/Departments/ArchiveDepartmentSheet",
  component: ArchiveDepartmentSheet,
  args: {
    open: true,
    department: mockEmptyDepartment,
    onOpenChange: createStorybookAction("onOpenChange"),
    onConfirm: createStorybookAction("onConfirm"),
  },
} satisfies Meta<typeof ArchiveDepartmentSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveArchiveDemo(
  props: React.ComponentProps<typeof ArchiveDepartmentSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center p-6 bg-bg">
      <Button onPress={() => setOpen(true)}>
        <Button.Label>{t("department.archive.title")}</Button.Label>
      </Button>
      <ArchiveDepartmentSheet
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          props.onOpenChange(next)
        }}
      />
    </View>
  )
}

export const ZeroMembersInteractive: Story = {
  render: (args) => (
    <InteractiveArchiveDemo {...args} department={mockEmptyDepartment} />
  ),
}

export const ActiveMembersWarning: Story = {
  render: (args) => (
    <InteractiveArchiveDemo {...args} department={mockDepartmentWithMembers} />
  ),
}

export const SubmittingState: Story = {
  args: {
    open: true,
    department: mockEmptyDepartment,
    isSubmitting: true,
  },
}

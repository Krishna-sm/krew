import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"
import { DepartmentActionSheet } from "../components/department-action-sheet"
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
  title: "Features/Departments/DepartmentActionSheet",
  component: DepartmentActionSheet,
  args: {
    open: true,
    department: mockDepartment,
    onOpenChange: createStorybookAction("onOpenChange"),
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
  },
} satisfies Meta<typeof DepartmentActionSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveActionSheetDemo(
  props: React.ComponentProps<typeof DepartmentActionSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center p-6 bg-bg">
      <Button onPress={() => setOpen(true)}>
        <Button.Label>{t("department.table.actions")}</Button.Label>
      </Button>
      <DepartmentActionSheet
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

export const Interactive: Story = {
  render: (args) => <InteractiveActionSheetDemo {...args} />,
}

export const OpenDefault: Story = {
  args: {
    open: true,
    department: mockDepartment,
  },
}

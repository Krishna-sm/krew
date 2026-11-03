import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"
import { RestoreDepartmentAlert } from "../components/restore-department-alert"
import type { DepartmentSummaryResponse } from "../types"

const mockArchivedDepartment: DepartmentSummaryResponse = {
  id: "dept-archived",
  name: "Legacy Support",
  code: "LEG",
  slug: "legacy-support",
  description: "Archived legacy support team",
  lead: null,
  leadId: null,
  memberCount: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: "2026-02-01T00:00:00.000Z",
  remark: "Legacy team",
}

const meta = {
  title: "Features/Departments/RestoreDepartmentAlert",
  component: RestoreDepartmentAlert,
  args: {
    open: true,
    department: mockArchivedDepartment,
    onOpenChange: createStorybookAction("onOpenChange"),
    onConfirm: createStorybookAction("onConfirm"),
  },
} satisfies Meta<typeof RestoreDepartmentAlert>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveRestoreDemo(
  props: React.ComponentProps<typeof RestoreDepartmentAlert>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center p-6 bg-bg">
      <Button onPress={() => setOpen(true)}>
        <Button.Label>{t("department.actions.unarchive")}</Button.Label>
      </Button>
      <RestoreDepartmentAlert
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
  render: (args) => <InteractiveRestoreDemo {...args} />,
}

export const SubmittingState: Story = {
  args: {
    open: true,
    department: mockArchivedDepartment,
    isSubmitting: true,
  },
}

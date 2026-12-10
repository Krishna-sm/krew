import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { ArchiveEmployeeSheet } from "../components/archive-employee-sheet"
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
  title: "Features/Employees/ArchiveEmployeeSheet",
  component: ArchiveEmployeeSheet,
  args: {
    open: true,
    employee: mockEmployee,
    onOpenChange: createStorybookAction("onOpenChange"),
    onConfirm: createStorybookAction("onConfirm"),
  },
} satisfies Meta<typeof ArchiveEmployeeSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveArchiveDemo(
  props: React.ComponentProps<typeof ArchiveEmployeeSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <Button
        variant="destructive"
        onPress={() => setOpen(true)}
        testID="storybook-open-archive-sheet"
      >
        <Button.Label>{t("common.actions.archive")}</Button.Label>
      </Button>
      <ArchiveEmployeeSheet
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

export const Default: Story = {
  render: (args) => <InteractiveArchiveDemo {...args} />,
}

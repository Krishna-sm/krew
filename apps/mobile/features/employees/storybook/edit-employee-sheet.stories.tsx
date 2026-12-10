import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { EditEmployeeSheet } from "../components/edit-employee-sheet"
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
  title: "Features/Employees/EditEmployeeSheet",
  component: EditEmployeeSheet,
  args: {
    open: true,
    employee: mockEmployee,
    onOpenChange: createStorybookAction("onOpenChange"),
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof EditEmployeeSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveEditDemo(
  props: React.ComponentProps<typeof EditEmployeeSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <Button
        variant="primary"
        onPress={() => setOpen(true)}
        testID="storybook-open-edit-sheet"
      >
        <Button.Label>{t("common.actions.edit")}</Button.Label>
      </Button>
      <EditEmployeeSheet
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
  render: (args) => <InteractiveEditDemo {...args} />,
}

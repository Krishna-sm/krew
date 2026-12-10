import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { RestoreEmployeeAlert } from "../components/restore-employee-alert"
import type { EmployeeSummaryResponse } from "../types"

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-2",
  name: "John Connor",
  email: "john@resistance.test",
  phoneNumber: "+919876543211",
  image: null,
  departmentId: "dept-1",
  department: "Security",
  designation: "Commander",
  role: "admin",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "archived",
  createdAt: "2026-01-01T00:00:00.000Z",
  archivedAt: "2026-02-01T00:00:00.000Z",
}

const meta = {
  title: "Features/Employees/RestoreEmployeeAlert",
  component: RestoreEmployeeAlert,
  args: {
    open: true,
    employee: mockEmployee,
    onOpenChange: createStorybookAction("onOpenChange"),
    onConfirm: createStorybookAction("onConfirm"),
  },
} satisfies Meta<typeof RestoreEmployeeAlert>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveRestoreDemo(
  props: React.ComponentProps<typeof RestoreEmployeeAlert>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <Button
        variant="primary"
        onPress={() => setOpen(true)}
        testID="storybook-open-restore-alert"
      >
        <Button.Label>{t("common.actions.restore")}</Button.Label>
      </Button>
      <RestoreEmployeeAlert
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
  render: (args) => <InteractiveRestoreDemo {...args} />,
}

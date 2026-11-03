import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"
import { DepartmentFormSheet } from "../components/department-form-sheet"
import type { DepartmentSummaryResponse } from "../types"

const mockDepartment: DepartmentSummaryResponse = {
  id: "dept-123",
  name: "Engineering",
  code: "ENG",
  slug: "engineering",
  description: "Core platform and infrastructure team",
  lead: {
    id: "lead-1",
    name: "Alex Johnson",
    email: "alex@example.com",
    image: null,
  },
  leadId: "lead-1",
  memberCount: 14,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const meta = {
  title: "Features/Departments/DepartmentFormSheet",
  component: DepartmentFormSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof DepartmentFormSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveFormDemo(
  props: React.ComponentProps<typeof DepartmentFormSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)
  const isEdit = Boolean(props.department)

  return (
    <View className="flex-1 items-center justify-center p-6 bg-bg">
      <Button onPress={() => setOpen(true)}>
        <Button.Label>
          {isEdit ? t("department.edit.title") : t("department.create.title")}
        </Button.Label>
      </Button>
      <DepartmentFormSheet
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

export const CreateMode: Story = {
  render: (args) => <InteractiveFormDemo {...args} department={null} />,
}

export const EditMode: Story = {
  render: (args) => (
    <InteractiveFormDemo {...args} department={mockDepartment} />
  ),
}

export const SubmittingState: Story = {
  args: {
    open: true,
    department: mockDepartment,
    isSubmitting: true,
  },
}

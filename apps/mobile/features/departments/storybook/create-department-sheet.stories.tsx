import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { CreateDepartmentSheet } from "../components/create-department-sheet"

const meta = {
  title: "Features/Departments/CreateDepartmentSheet",
  component: CreateDepartmentSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof CreateDepartmentSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveSheetDemo(
  props: React.ComponentProps<typeof CreateDepartmentSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)
  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <Button onPress={() => setOpen(true)}>
        <Button.Label>{t("common.actions.open")}</Button.Label>
      </Button>
      <CreateDepartmentSheet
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
  render: (args) => <InteractiveSheetDemo {...args} />,
}

export const OpenDefault: Story = {
  args: {
    open: true,
  },
}

export const SubmittingState: Story = {
  args: {
    open: true,
    isSubmitting: true,
  },
}

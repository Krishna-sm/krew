import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { CreateEmployeeSheet } from "../components/create-employee-sheet"

const meta = {
  title: "Features/Employees/CreateEmployeeSheet",
  component: CreateEmployeeSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof CreateEmployeeSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveCreateDemo(
  props: React.ComponentProps<typeof CreateEmployeeSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <Button
        variant="primary"
        onPress={() => setOpen(true)}
        testID="storybook-open-create-sheet"
      >
        <Button.Label>{t("common.actions.create")}</Button.Label>
      </Button>
      <CreateEmployeeSheet
        {...props}
        open={open}
        onOpenChange={(next: boolean) => {
          setOpen(next)
          props.onOpenChange(next)
        }}
      />
    </View>
  )
}

export const Default: Story = {
  render: (args: React.ComponentProps<typeof CreateEmployeeSheet>) => (
    <InteractiveCreateDemo {...args} />
  ),
}

export const InitialClosed: Story = {
  render: (args: React.ComponentProps<typeof CreateEmployeeSheet>) => (
    <InteractiveCreateDemo {...args} open={false} />
  ),
}

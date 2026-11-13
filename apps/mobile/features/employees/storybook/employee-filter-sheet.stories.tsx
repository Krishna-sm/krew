import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { EmployeeFilterSheet } from "../components/employee-filter-sheet"

const meta = {
  title: "Features/Employees/EmployeeFilterSheet",
  component: EmployeeFilterSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onApply: createStorybookAction("onApply"),
  },
} satisfies Meta<typeof EmployeeFilterSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveFilterDemo(
  props: React.ComponentProps<typeof EmployeeFilterSheet>
) {
  const { t } = useT()
  const [open, setOpen] = React.useState(props.open)

  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <Button
        variant="primary"
        onPress={() => setOpen(true)}
        testID="storybook-open-filter-sheet"
      >
        <Button.Label>{t("common.actions.open")}</Button.Label>
      </Button>
      <EmployeeFilterSheet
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
  render: (args: React.ComponentProps<typeof EmployeeFilterSheet>) => (
    <InteractiveFilterDemo {...args} />
  ),
}

export const InitialClosed: Story = {
  render: (args: React.ComponentProps<typeof EmployeeFilterSheet>) => (
    <InteractiveFilterDemo {...args} open={false} />
  ),
}

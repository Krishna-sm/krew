import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DepartmentFilterSheet } from "../components/department-filter-sheet"

const meta = {
  title: "Features/Departments/DepartmentFilterSheet",
  component: DepartmentFilterSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onApply: createStorybookAction("onApply"),
  },
} satisfies Meta<typeof DepartmentFilterSheet>

export default meta
type Story = StoryObj<typeof meta>

function InteractiveFilterDemo(
  props: React.ComponentProps<typeof DepartmentFilterSheet>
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
      <DepartmentFilterSheet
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
  render: (args: React.ComponentProps<typeof DepartmentFilterSheet>) => (
    <InteractiveFilterDemo {...args} />
  ),
}

export const InitialClosed: Story = {
  render: (args: React.ComponentProps<typeof DepartmentFilterSheet>) => (
    <InteractiveFilterDemo {...args} open={false} />
  ),
}

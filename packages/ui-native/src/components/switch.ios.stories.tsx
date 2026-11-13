import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Alert } from "./alert"
import { Switch } from "./switch"
import { Typography } from "./typography"

const meta = {
  title: "Components/Switch",
  component: Switch,
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const IOSNative: Story = {
  render: () => (
    <ScrollView className="flex-1 bg-bg p-4">
      <View className="mb-4">
        <Typography variant="heading-20" color="text">
          iOS Native UISwitch
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Renders Apple's native UISwitch on iOS with semantic design tokens
          mapped to track and thumb, preserving authentic spring physics, fluid
          momentum, and system haptics.
        </Typography>
      </View>
      <View className="items-center justify-center rounded-card border border-border bg-surface p-8">
        <Switch
          defaultChecked={true}
          testID="ios-native-switch"
          accessibilityLabel="iOS native switch"
        />
      </View>
    </ScrollView>
  ),
}

function IOSConfirmSwitchDemo() {
  const [enabled, setEnabled] = React.useState(true)
  const [confirmOpen, setConfirmOpen] = React.useState(false)

  const handleCheckedChange = (nextChecked: boolean) => {
    if (!nextChecked) {
      setConfirmOpen(true)
    } else {
      setEnabled(true)
    }
  }

  return (
    <ScrollView className="flex-1 bg-bg p-4">
      <View className="mb-4">
        <Typography variant="heading-20" color="text">
          iOS Switch with Confirmation
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Toggling off native UISwitch with explicit confirmation prompt before
          disabling biometric authentication.
        </Typography>
      </View>
      <View className="items-center justify-center rounded-card border border-border bg-surface p-8">
        <Switch
          checked={enabled}
          onCheckedChange={handleCheckedChange}
          testID="ios-confirm-switch"
          accessibilityLabel="iOS confirm switch"
        />
      </View>
      <Alert
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Turn Off Face ID?"
        description="You will need to enter your master password to unlock the workspace."
        actions={[
          {
            children: "Cancel",
            variant: "secondary",
            onPress: () => setConfirmOpen(false),
          },
          {
            children: "Turn Off",
            variant: "destructive",
            onPress: () => {
              setEnabled(false)
              setConfirmOpen(false)
            },
          },
        ]}
      />
    </ScrollView>
  )
}

export const IOSConfirm: Story = {
  render: () => <IOSConfirmSwitchDemo />,
}

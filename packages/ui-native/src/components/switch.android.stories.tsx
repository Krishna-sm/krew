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

export const AndroidGesturePan: Story = {
  render: () => (
    <ScrollView className="flex-1 bg-bg p-4">
      <View className="mb-4">
        <Typography variant="heading-20" color="text">
          Android Drag & Pan Gesture
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Drag the thumb left and right. Releasing past the 50% midpoint (10px)
          or flicking with momentum snaps smoothly using Reanimated spring
          physics and triggers selection haptics.
        </Typography>
      </View>
      <View className="items-center justify-center rounded-card border border-border bg-surface p-8">
        <Switch
          defaultChecked={false}
          testID="android-pan-switch"
          accessibilityLabel="Android draggable switch"
        />
      </View>
    </ScrollView>
  ),
}

function AndroidConfirmSwitchDemo() {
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
          Android Switch with Confirmation
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Toggling off requires explicit confirmation via an Alert dialog before
          updating state.
        </Typography>
      </View>
      <View className="items-center justify-center rounded-card border border-border bg-surface p-8">
        <Switch
          checked={enabled}
          onCheckedChange={handleCheckedChange}
          testID="android-confirm-switch"
          accessibilityLabel="Android confirm switch"
        />
      </View>
      <Alert
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Disable Automatic Clock-out?"
        description="Disabling automatic clock-out will require you to manually clock out when leaving the site."
        actions={[
          {
            children: "Cancel",
            variant: "secondary",
            onPress: () => setConfirmOpen(false),
          },
          {
            children: "Disable",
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

export const AndroidConfirm: Story = {
  render: () => <AndroidConfirmSwitchDemo />,
}

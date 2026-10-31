import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { Button } from "./button"
import { Switch } from "./switch"
import { Typography } from "./typography"

const meta = {
  title: "Components/Switch",
  component: Switch,
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Switch
        defaultChecked={false}
        testID="switch-default"
        accessibilityLabel="Default toggle"
      />
    </View>
  ),
}

function ControlledSwitchDemo() {
  const [enabled, setEnabled] = React.useState(false)

  return (
    <View className="flex-1 items-center justify-center gap-6 bg-bg p-4">
      <View className="items-center gap-2">
        <Switch
          checked={enabled}
          onCheckedChange={setEnabled}
          testID="switch-controlled"
          accessibilityLabel="Controlled state"
        />
        <Typography variant="body-14" color="text">
          {enabled ? "State: Active" : "State: Inactive"}
        </Typography>
      </View>
      <View className="flex-row gap-3">
        <Button
          variant="secondary"
          size="sm"
          onPress={() => setEnabled((prev) => !prev)}
        >
          <Button.Label>Toggle</Button.Label>
        </Button>
        <Button variant="ghost" size="sm" onPress={() => setEnabled(false)}>
          <Button.Label>Reset</Button.Label>
        </Button>
      </View>
    </View>
  )
}

export const Controlled: Story = {
  render: () => <ControlledSwitchDemo />,
}

export const Disabled: Story = {
  render: () => (
    <View className="flex-1 justify-center gap-6 bg-bg p-4">
      <View className="flex-row items-center justify-between rounded-card border border-border bg-surface p-4">
        <Typography variant="body-14" color="text-muted">
          Disabled (Unchecked)
        </Typography>
        <Switch
          disabled
          defaultChecked={false}
          accessibilityLabel="Disabled unchecked"
        />
      </View>
      <View className="flex-row items-center justify-between rounded-card border border-border bg-surface p-4">
        <Typography variant="body-14" color="text-muted">
          Disabled (Checked)
        </Typography>
        <Switch
          disabled
          defaultChecked={true}
          accessibilityLabel="Disabled checked"
        />
      </View>
    </View>
  ),
}

export const AndroidGesturePan: Story = {
  render: () => {
    return (
      <ScrollView className="flex-1 bg-bg p-4">
        <View className="mb-4">
          <Typography variant="heading-20" color="text">
            Android Drag & Pan Gesture
          </Typography>
          <Typography variant="body-14" color="text-muted" className="mt-1">
            Drag the thumb left and right. Releasing past the 50% midpoint
            (10px) or flicking with momentum snaps smoothly using Reanimated
            spring physics and triggers selection haptics.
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
    )
  },
}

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

function SettingsRowDemo() {
  const [autoClock, setAutoClock] = React.useState(true)
  const [shiftAlerts, setShiftAlerts] = React.useState(false)
  const [biometrics, setBiometrics] = React.useState(true)

  return (
    <ScrollView className="flex-1 bg-bg p-4">
      <View className="mb-4">
        <Typography variant="heading-20" color="text">
          Settings Preferences
        </Typography>
        <Typography variant="caption-12" color="text-muted" className="mt-1">
          Composing Switch with Typography inside standard list rows.
        </Typography>
      </View>

      <View className="overflow-hidden rounded-card border border-border bg-surface">
        <View className="flex-row items-center justify-between border-b border-border p-4">
          <View className="flex-1 pr-4">
            <Typography variant="body-14-medium" color="text">
              Automatic Clock-out
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Clock out when leaving designated geo-fence boundary
            </Typography>
          </View>
          <Switch
            checked={autoClock}
            onCheckedChange={setAutoClock}
            accessibilityLabel="Automatic Clock-out"
          />
        </View>

        <View className="flex-row items-center justify-between border-b border-border p-4">
          <View className="flex-1 pr-4">
            <Typography variant="body-14-medium" color="text">
              Shift Notifications
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Receive alerts 15 minutes before scheduled shifts
            </Typography>
          </View>
          <Switch
            checked={shiftAlerts}
            onCheckedChange={setShiftAlerts}
            accessibilityLabel="Shift Notifications"
          />
        </View>

        <View className="flex-row items-center justify-between p-4">
          <View className="flex-1 pr-4">
            <Typography variant="body-14-medium" color="text">
              Biometric Lock
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Require Face ID / Fingerprint to open app
            </Typography>
          </View>
          <Switch
            checked={biometrics}
            onCheckedChange={setBiometrics}
            accessibilityLabel="Biometric Lock"
          />
        </View>
      </View>
    </ScrollView>
  )
}

export const ComposedWithTypography: Story = {
  render: () => <SettingsRowDemo />,
}

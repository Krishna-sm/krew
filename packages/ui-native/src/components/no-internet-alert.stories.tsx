import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { Button } from "./button"
import { NoInternetAlert, type NoInternetAlertProps } from "./no-internet-alert"

const meta = {
  title: "Components/NoInternetAlert",
  component: NoInternetAlert,
  args: {
    open: false,
    onOpenChange: () => {},
  },
} satisfies Meta<typeof NoInternetAlert>

export default meta
type Story = StoryObj<typeof meta>

function NoInternetAlertDemo({
  triggerText,
  ...props
}: Omit<NoInternetAlertProps, "open" | "onOpenChange"> & {
  triggerText: string
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button onPress={() => setOpen(true)}>{triggerText}</Button>
      <NoInternetAlert {...props} open={open} onOpenChange={setOpen} />
    </View>
  )
}

function InteractiveDemo() {
  const [open, setOpen] = React.useState(false)
  const [status, setStatus] = React.useState<
    "offline" | "reconnecting" | "online"
  >("offline")

  const handleRetry = () => {
    setStatus("reconnecting")
    setTimeout(() => {
      setStatus("online")
      setTimeout(() => {
        setOpen(false)
        setStatus("offline")
      }, 1000)
    }, 1500)
  }

  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button onPress={() => setOpen(true)}>Simulate Network Failure</Button>
      <NoInternetAlert
        open={open}
        onOpenChange={setOpen}
        status={status}
        onRetry={handleRetry}
      />
    </View>
  )
}

export const Offline: Story = {
  render: () => (
    <NoInternetAlertDemo triggerText="Open Offline Alert" status="offline" />
  ),
}

export const Reconnecting: Story = {
  render: () => (
    <NoInternetAlertDemo
      triggerText="Open Reconnecting Alert"
      status="reconnecting"
    />
  ),
}

export const Online: Story = {
  render: () => (
    <NoInternetAlertDemo triggerText="Open Online Alert" status="online" />
  ),
}

export const Interactive: Story = {
  render: () => <InteractiveDemo />,
}

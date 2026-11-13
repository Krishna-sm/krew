import type { Meta, StoryObj } from "@storybook/react-native"
import type * as React from "react"
import { View } from "react-native"

import { Button } from "./button"
import { toast, Toaster } from "./toast"

const meta = {
  title: "Components/Toast/Recipes",
  component: Toaster,
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

function Screen({ children }: { children: React.ReactNode }) {
  return <View className="flex-1 gap-3 bg-bg p-4">{children}</View>
}

function Trigger({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Button variant="secondary" onPress={onPress}>
      {label}
    </Button>
  )
}

const sendLeave = (outcome: "success" | "error") => {
  const id = toast.loading("Sending leave request…")
  setTimeout(() => {
    if (outcome === "success") toast.success("Leave request sent", { id })
    else
      toast.error("Could not send leave request", {
        id,
        description: "Check your connection and try again.",
        action: { label: "Retry", onClick: () => sendLeave("success") },
      })
  }, 1500)
}

export const LeaveRequestSent: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Send leave request"
        onPress={() => sendLeave("success")}
      />
    </Screen>
  ),
}

export const SendFailedThenRetry: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Send leave request (offline)"
        onPress={() => sendLeave("error")}
      />
    </Screen>
  ),
}

export const UndoWithdraw: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Withdraw leave request"
        onPress={() =>
          toast("Leave request withdrawn", {
            action: {
              label: "Undo",
              onClick: () => toast.success("Leave request restored"),
            },
          })
        }
      />
    </Screen>
  ),
}

export const OfflineUntilReconnected: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Go offline"
        onPress={() =>
          toast.warning("You are offline", {
            id: "network",
            description: "Punches are saved on this phone and sync later.",
            duration: Infinity,
          })
        }
      />
      <Trigger
        label="Reconnect"
        onPress={() => toast.success("Back online", { id: "network" })}
      />
    </Screen>
  ),
}

export const CopyEmployeeId: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Copy employee ID"
        onPress={() => {
          toast.info("Copying…", { id: "clipboard" })
          setTimeout(
            () => toast.success("Employee ID copied", { id: "clipboard" }),
            600
          )
        }}
      />
    </Screen>
  ),
}

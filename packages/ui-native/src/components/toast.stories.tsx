import type { Meta, StoryObj } from "@storybook/react-native"
import type * as React from "react"
import { View } from "react-native"

import { Button } from "./button"
import { toast, Toaster } from "./toast"
import { Typography } from "./typography"

const meta = {
  title: "Components/Toast",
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

export const Default: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Show toast"
        onPress={() => toast("Copied to clipboard")}
      />
    </Screen>
  ),
}

export const Variants: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Success"
        onPress={() => toast.success("Leave request sent")}
      />
      <Trigger
        label="Info"
        onPress={() => toast.info("Sync runs every 15 minutes")}
      />
      <Trigger
        label="Warning"
        onPress={() => toast.warning("You are offline")}
      />
      <Trigger
        label="Error"
        onPress={() => toast.error("Could not save changes")}
      />
    </Screen>
  ),
}

export const WithDescription: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Show with description"
        onPress={() =>
          toast.success("Copied to clipboard", {
            description: "The employee ID is ready to paste.",
          })
        }
      />
    </Screen>
  ),
}

export const WithAction: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Withdraw leave"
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

export const Full: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Show full toast"
        onPress={() =>
          toast.success("Copied to clipboard", {
            description: "The employee ID is ready to paste.",
            action: { label: "Undo", onClick: () => {} },
            dismissible: true,
          })
        }
      />
    </Screen>
  ),
}

const save = (outcome: "success" | "error") => {
  const id = toast.loading("Saving leave request…")
  setTimeout(() => {
    if (outcome === "success") toast.success("Leave request sent", { id })
    else
      toast.error("Could not send leave request", {
        id,
        action: { label: "Retry", onClick: () => save("success") },
      })
  }, 1500)
}

export const Loading: Story = {
  render: () => (
    <Screen>
      <Typography color="text-muted">
        A spinner shows while the request runs, then the same toast turns into
        the result with its own icon.
      </Typography>
      <Trigger label="Send (succeeds)" onPress={() => save("success")} />
      <Trigger label="Send (fails)" onPress={() => save("error")} />
    </Screen>
  ),
}

export const Positions: Story = {
  render: () => (
    <Screen>
      <Typography color="text-muted">
        Bottom is the default. Pass `position: "top"` to show a toast under the
        status bar.
      </Typography>
      <Trigger label="Bottom" onPress={() => toast("Shown at the bottom")} />
      <Trigger
        label="Top"
        onPress={() => toast("Shown at the top", { position: "top" })}
      />
    </Screen>
  ),
}

export const LongTitle: Story = {
  render: () => (
    <Screen>
      <Typography color="text-muted">
        Titles with long text wrap onto the next line without truncation.
      </Typography>
      <Trigger
        label="Show long error toast"
        onPress={() =>
          toast.error(
            'Department with name "Engineering and Infrastructure Platform Operations" already exists.'
          )
        }
      />
      <Trigger
        label="Show long success toast"
        onPress={() =>
          toast.success(
            "Your changes have been saved successfully and all team members have been notified of the updates."
          )
        }
      />
    </Screen>
  ),
}

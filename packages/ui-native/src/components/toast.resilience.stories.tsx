import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Button } from "./button"
import { toast, Toaster } from "./toast"
import { Typography } from "./typography"

const meta = {
  title: "Components/Toast/Resilience",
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

export const LongContent: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Show long toast"
        onPress={() =>
          toast.warning(
            "Your attendance for the week of 12 October could not be synced with payroll",
            {
              description:
                "We tried three times. Check your connection, then open Attendance and pull to refresh. If the problem continues, contact your HR partner before payroll closes on Friday.",
              action: { label: "Retry", onClick: () => {} },
              dismissible: true,
            }
          )
        }
      />
    </Screen>
  ),
}

export const OneAtATime: Story = {
  render: () => (
    <Screen>
      <Typography color="text-muted">
        Mobile shows one toast at a time. Each new toast replaces the one on
        screen.
      </Typography>
      <Trigger
        label="Show five quickly"
        onPress={() => {
          for (const n of [1, 2, 3, 4, 5]) toast(`Punch ${n} saved`)
        }}
      />
      <Trigger
        label="Press me three times"
        onPress={() => toast.success("Leave request sent")}
      />
    </Screen>
  ),
}

export const AutoDismiss: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Show for 1.5 seconds"
        onPress={() => toast("Punch-in saved", { duration: 1500 })}
      />
    </Screen>
  ),
}

export const SwipeToDismiss: Story = {
  render: () => (
    <Screen>
      <Typography color="text-muted">
        Swipe a bottom toast down, a top toast up, or either one sideways.
      </Typography>
      <Trigger
        label="Bottom toast"
        onPress={() => toast("Swipe me down", { duration: Infinity })}
      />
      <Trigger
        label="Top toast"
        onPress={() =>
          toast("Swipe me up", { duration: Infinity, position: "top" })
        }
      />
    </Screen>
  ),
}

export const DismissAll: Story = {
  render: () => (
    <Screen>
      <Trigger
        label="Show top and bottom"
        onPress={() => {
          toast.success("Leave request sent")
          toast.info("Sync runs every 15 minutes", { position: "top" })
        }}
      />
      <Trigger label="Dismiss all" onPress={() => toast.dismiss()} />
    </Screen>
  ),
}

const TABS = ["Home", "Leave", "Team"] as const

function BehindStaysTappableDemo() {
  const [tab, setTab] = React.useState<(typeof TABS)[number]>("Home")
  const [taps, setTaps] = React.useState(0)

  return (
    <View className="flex-1 bg-bg">
      <ScrollView contentContainerClassName="gap-3 p-4">
        <Button
          onPress={() =>
            toast("Leave request withdrawn", {
              duration: Infinity,
              action: { label: "Undo", onClick: () => {} },
            })
          }
        >
          Show a toast that stays
        </Button>
        <Typography color="text-muted">
          With the toast open, tap the cards and the tabs. The counter and the
          active tab must change.
        </Typography>
        <Typography variant="subhead-16" testID="tap-count">
          {`${tab} · ${taps} taps`}
        </Typography>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Button
            key={n}
            variant="secondary"
            size="lg"
            onPress={() => setTaps((count) => count + 1)}
          >
            {`Attendance card ${n}`}
          </Button>
        ))}
      </ScrollView>
      <View className="flex-row gap-2 border-t border-border bg-surface p-2 pb-6">
        {TABS.map((name) => (
          <Button
            key={name}
            variant={tab === name ? "primary" : "ghost"}
            onPress={() => setTab(name)}
            className="flex-1"
          >
            {name}
          </Button>
        ))}
      </View>
    </View>
  )
}

export const BehindStaysTappable: Story = {
  render: () => <BehindStaysTappableDemo />,
}

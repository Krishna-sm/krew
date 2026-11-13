import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { BottomSheet } from "../components/bottom-sheet"
import { Button } from "../components/button"
import { Card } from "../components/card"
import { Typography } from "../components/typography"
import { KudosHeartIllustration } from "./empty"
import {
  RadarIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
} from "./network"
import {
  FallenDotIllustration,
  FourOhFourIllustration,
  WanderingPeriodIllustration,
} from "./not-found"
import { ForcedUpdateIllustration, RingFillIllustration } from "./update"

const meta = {
  title: "Illustrations/System states/Recipes",
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

type Status = "offline" | "reconnecting" | "online"

function useRetry() {
  const [status, setStatus] = React.useState<Status>("offline")
  React.useEffect(() => {
    if (status === "offline") return
    const next = setTimeout(
      () => setStatus(status === "reconnecting" ? "online" : "offline"),
      status === "reconnecting" ? 1300 : 2600
    )
    return () => clearTimeout(next)
  }, [status])
  return { status, retry: () => setStatus("reconnecting") }
}

function Message({
  art,
  title,
  body,
  children,
}: {
  art: React.ReactNode
  title: string
  body: string
  children?: React.ReactNode
}) {
  return (
    <View className="items-center">
      <View className="w-48">{art}</View>
      <Typography
        variant="heading-20"
        color="text"
        accessibilityRole="header"
        className="mt-2 text-center"
      >
        {title}
      </Typography>
      <Typography
        variant="body-14"
        color="text-muted"
        className="mt-1 text-center"
      >
        {body}
      </Typography>
      {children && <View className="mt-5 w-full gap-2">{children}</View>}
    </View>
  )
}

function Screen({ children }: { children: React.ReactNode }) {
  return <View className="flex-1 justify-center bg-bg px-6">{children}</View>
}

function OfflineScreen() {
  const { status, retry } = useRetry()
  return (
    <Screen>
      <Message
        art={<SignalHuntIllustration status={status} />}
        title="You’re offline"
        body="Krew can’t reach the server. Check your Wi‑Fi or mobile data."
      >
        <Button loading={status === "reconnecting"} onPress={retry}>
          Retry
        </Button>
      </Message>
    </Screen>
  )
}

export const NetworkErrorScreen: Story = { render: () => <OfflineScreen /> }

function FailedCard() {
  const { status, retry } = useRetry()
  return (
    <Screen>
      <Card>
        <Card.Header>
          <Card.Title>This week</Card.Title>
        </Card.Header>
        <Card.Content>
          <Message
            art={<UnpluggedDotIllustration status={status} />}
            title="Couldn’t load attendance"
            body="The connection dropped before this card loaded."
          >
            <Button
              variant="secondary"
              loading={status === "reconnecting"}
              onPress={retry}
            >
              Retry
            </Button>
          </Message>
        </Card.Content>
      </Card>
    </Screen>
  )
}

export const NetworkErrorCard: Story = { render: () => <FailedCard /> }

function SheetRecipe({
  trigger,
  dismissible = true,
  children,
}: {
  trigger: string
  dismissible?: boolean
  children: (close: () => void) => React.ReactNode
}) {
  const [open, setOpen] = React.useState(true)
  return (
    <Screen>
      <Button onPress={() => setOpen(true)}>{trigger}</Button>
      <BottomSheet open={open} onOpenChange={setOpen} dismissible={dismissible}>
        <BottomSheet.Backdrop />
        {dismissible && <BottomSheet.Handle />}
        <BottomSheet.Body>
          <View className="pb-6">{children(() => setOpen(false))}</View>
        </BottomSheet.Body>
      </BottomSheet>
    </Screen>
  )
}

function NotSent() {
  const { status, retry } = useRetry()
  return (
    <SheetRecipe trigger="Submit leave">
      {(close) => (
        <Message
          art={<RadarIllustration status={status} />}
          title="Request not sent"
          body="Your leave request didn’t reach Krew. Check your connection and try again."
        >
          <Button loading={status === "reconnecting"} onPress={retry}>
            Retry
          </Button>
          <Button variant="ghost" onPress={close}>
            Cancel
          </Button>
        </Message>
      )}
    </SheetRecipe>
  )
}

export const NetworkErrorSheet: Story = { render: () => <NotSent /> }

export const EmptyKudosSheet: Story = {
  render: () => (
    <SheetRecipe trigger="Open kudos">
      {(close) => (
        <Message
          art={<KudosHeartIllustration />}
          title="No kudos yet"
          body="Be the first to thank a teammate. It takes ten seconds."
        >
          <Button onPress={close}>Give kudos</Button>
        </Message>
      )}
    </SheetRecipe>
  ),
}

export const NotFoundScreen: Story = {
  render: () => (
    <Screen>
      <Message
        art={<FourOhFourIllustration />}
        title="Page not found"
        body="This link is broken or the page has moved."
      >
        <Button>Go to Home</Button>
      </Message>
    </Screen>
  ),
}

export const NotFoundSheet: Story = {
  render: () => (
    <SheetRecipe trigger="Open notification">
      {(close) => (
        <Message
          art={<FallenDotIllustration />}
          title="Request no longer exists"
          body="It was withdrawn or already handled by another approver."
        >
          <Button onPress={close}>Got it</Button>
        </Message>
      )}
    </SheetRecipe>
  ),
}

export const NotFoundInScreen: Story = {
  render: () => (
    <Screen>
      <Message
        art={<WanderingPeriodIllustration />}
        title="We couldn’t find that request"
        body="It may have been deleted. Check your Leave list."
      >
        <Button>Open Leave</Button>
      </Message>
    </Screen>
  ),
}

function SoftUpdate() {
  const [progress, setProgress] = React.useState<number | undefined>()
  React.useEffect(() => {
    if (progress === undefined || progress >= 1) return
    const tick = setTimeout(() => setProgress(Math.min(1, progress + 0.1)), 160)
    return () => clearTimeout(tick)
  }, [progress])
  const done = progress !== undefined && progress >= 1
  return (
    <SheetRecipe trigger="Check for updates">
      {(close) => (
        <Message
          art={<RingFillIllustration progress={progress} />}
          title="A new version is ready"
          body="Krew 2.4 makes check-in faster and fixes a few bugs."
        >
          <Button
            loading={progress !== undefined && !done}
            onPress={() => (done ? close() : setProgress(0))}
          >
            {done ? "Restart" : "Update"}
          </Button>
          <Button variant="ghost" onPress={close}>
            Later
          </Button>
        </Message>
      )}
    </SheetRecipe>
  )
}

export const UpdateSheet: Story = { render: () => <SoftUpdate /> }

export const ForcedUpdateSheet: Story = {
  render: () => (
    <SheetRecipe trigger="Open app" dismissible={false}>
      {() => (
        <Message
          art={<ForcedUpdateIllustration />}
          title="Update required"
          body="This version is no longer supported. Update to keep checking in."
        >
          <Button>Update now</Button>
        </Message>
      )}
    </SheetRecipe>
  ),
}

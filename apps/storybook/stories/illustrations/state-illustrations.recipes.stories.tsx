import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"
import {
  FallenDotIllustration,
  FourOhFourIllustration,
  KudosHeartIllustration,
  RadarIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
  WanderingPeriodIllustration,
} from "@krew/ui/illustration"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

const meta = {
  title: "Illustrations/System states/Recipes",
  parameters: { layout: "centered" },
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
  return {
    status,
    retry: () => setStatus("reconnecting"),
  }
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
    <div className="flex flex-col items-center text-center">
      <div className="w-48">{art}</div>
      <Typography as="h2" variant="heading-20" color="text" className="mt-2">
        {title}
      </Typography>
      <Typography
        as="p"
        variant="body-14"
        color="text-muted"
        className="mt-1 max-w-72"
      >
        {body}
      </Typography>
      {children && <div className="mt-5 flex gap-2">{children}</div>}
    </div>
  )
}

function OfflinePage() {
  const { status, retry } = useRetry()
  return (
    <Message
      art={<SignalHuntIllustration status={status} />}
      title="You’re offline"
      body="Krew can’t reach the server. Check your connection and try again."
    >
      <Button loading={status === "reconnecting"} onClick={retry}>
        <Icon.ArrowsClockwise />
        Retry
      </Button>
    </Message>
  )
}

export const NetworkErrorPage: Story = { render: () => <OfflinePage /> }

function FailedCard() {
  const { status, retry } = useRetry()
  return (
    <Card className="w-80">
      <Card.Header>
        <Card.Title>Pending approvals</Card.Title>
      </Card.Header>
      <Card.Content>
        <Message
          art={<UnpluggedDotIllustration status={status} />}
          title="Couldn’t load requests"
          body="The connection dropped before this card loaded."
        >
          <Button
            variant="secondary"
            loading={status === "reconnecting"}
            onClick={retry}
          >
            Retry
          </Button>
        </Message>
      </Card.Content>
    </Card>
  )
}

export const NetworkErrorCard: Story = { render: () => <FailedCard /> }

function NotSentDialog() {
  const [open, setOpen] = React.useState(true)
  const { status, retry } = useRetry()
  return (
    <Modal open={open} onOpenChange={setOpen}>
      <Modal.Trigger asChild>
        <Button>Approve request</Button>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content>
        <Modal.Body>
          <div className="mx-auto w-44">
            <RadarIllustration status={status} />
          </div>
          <Modal.Title>Approval not sent</Modal.Title>
          <Modal.Description>
            Check your connection and try again.
          </Modal.Description>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button loading={status === "reconnecting"} onClick={retry}>
            Retry
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

export const NetworkErrorDialog: Story = { render: () => <NotSentDialog /> }

export const EmptyKudos: Story = {
  render: () => (
    <Card className="w-80">
      <Card.Content>
        <Message
          art={<KudosHeartIllustration />}
          title="No kudos yet"
          body="Be the first to thank a teammate."
        >
          <Button>
            <Icon.Heart />
            Give kudos
          </Button>
        </Message>
      </Card.Content>
    </Card>
  ),
}

export const PageNotFound: Story = {
  render: () => (
    <Message
      art={<FourOhFourIllustration />}
      title="Page not found"
      body="This link is broken or the page has moved."
    >
      <Button variant="secondary">Go back</Button>
      <Button>Go to Dashboard</Button>
    </Message>
  ),
}

function GoneDialog() {
  const [open, setOpen] = React.useState(true)
  return (
    <Modal open={open} onOpenChange={setOpen}>
      <Modal.Trigger asChild>
        <Button>Open notification</Button>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content>
        <Modal.Body>
          <div className="mx-auto w-44">
            <FallenDotIllustration />
          </div>
          <Modal.Title>Request no longer exists</Modal.Title>
          <Modal.Description>
            It was withdrawn or already handled by another approver.
          </Modal.Description>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => setOpen(false)}>Got it</Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

export const NotFoundDialog: Story = { render: () => <GoneDialog /> }

export const NotFoundInPage: Story = {
  render: () => (
    <Message
      art={<WanderingPeriodIllustration />}
      title="We couldn’t find that request"
      body="It may have been deleted. Check the Leave list."
    >
      <Button>Open Leave</Button>
    </Message>
  ),
}

import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { Badge } from "./badge"
import { BottomSheet } from "./bottom-sheet"
import { Button } from "./button"
import { Field } from "./field"
import { Input } from "./input"
import { Typography } from "./typography"

const meta = {
  title: "Components/BottomSheet/Nested",
  component: BottomSheet,
  args: {
    open: false,
  },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

function LeaveRequestReview() {
  const [open, setOpen] = React.useState(false)
  const [rejectOpen, setRejectOpen] = React.useState(false)
  const [reason, setReason] = React.useState("")
  const [decision, setDecision] = React.useState("")

  function reject() {
    setDecision(`Rejected: ${reason}`)
    setRejectOpen(false)
    setOpen(false)
  }

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-4">
      <Button onPress={() => setOpen(true)}>Review leave request</Button>
      {decision ? (
        <Typography
          variant="body-14-medium"
          color="text"
          accessibilityLiveRegion="polite"
        >
          {decision}
        </Typography>
      ) : null}

      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Priya Raman · Casual leave</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <View className="items-start gap-3 pb-2">
            <Badge variant="warning" dot label="Pending your approval" />
            <Typography variant="body-14" color="text-muted">
              12 to 14 November 2026 · 3 working days
            </Typography>
            <Typography variant="body-14" color="text">
              Sister&apos;s wedding in Kochi. I&apos;ll hand over the payroll
              reconciliation to Arjun before I leave.
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Casual leave balance after approval: 4 of 12 days.
            </Typography>
          </View>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            variant="secondary"
            className="flex-1"
            onPress={() => setRejectOpen(true)}
          >
            Reject
          </Button>
          <Button
            className="flex-1"
            onPress={() => {
              setDecision("Approved")
              setOpen(false)
            }}
          >
            Approve
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>

      <BottomSheet open={rejectOpen} onOpenChange={setRejectOpen}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Reject Priya&apos;s request?</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Field>
            <Field.Label>Reason</Field.Label>
            <Input
              value={reason}
              onChangeText={setReason}
              placeholder="Quarter-end close needs full team"
            />
            <Field.Description>
              Priya sees this reason in the app.
            </Field.Description>
          </Field>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            variant="secondary"
            className="flex-1"
            onPress={() => setRejectOpen(false)}
          >
            Keep reviewing
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            disabled={reason.trim() === ""}
            onPress={reject}
          >
            Reject request
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const RejectWithReason: Story = {
  render: () => <LeaveRequestReview />,
}

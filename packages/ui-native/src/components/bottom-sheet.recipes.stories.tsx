import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { BottomSheet } from "./bottom-sheet"
import { Button } from "./button"
import { Field } from "./field"
import { Input } from "./input"
import { RadioGroup } from "./radio-group"
import { Typography } from "./typography"

const meta = {
  title: "Components/BottomSheet/Recipes",
  component: BottomSheet,
  args: {
    open: false,
  },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

const LEAVE_TYPES = {
  casual: "Casual",
  sick: "Sick",
  earned: "Earned",
} as const

type LeaveType = keyof typeof LEAVE_TYPES

interface LeaveDraft {
  type: LeaveType | ""
  from: string
  to: string
  reason: string
}

type LeaveErrors = Partial<Record<keyof LeaveDraft, string>>

const EMPTY_DRAFT: LeaveDraft = { type: "", from: "", to: "", reason: "" }
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function validateLeave(draft: LeaveDraft): LeaveErrors {
  const errors: LeaveErrors = {}
  if (!draft.type) errors.type = "Pick a leave type"
  if (!ISO_DATE.test(draft.from)) errors.from = "Use YYYY-MM-DD"
  if (!ISO_DATE.test(draft.to)) errors.to = "Use YYYY-MM-DD"
  else if (draft.to < draft.from)
    errors.to = "End date can't be before the start date"
  if (draft.reason.trim().length < 3)
    errors.reason = "Tell your manager why, briefly"
  return errors
}

function ApplyLeave() {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState(EMPTY_DRAFT)
  const [errors, setErrors] = React.useState<LeaveErrors>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState("")

  function update(patch: Partial<LeaveDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function submit() {
    const nextErrors = validateLeave(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0 || !draft.type) return
    const type = draft.type
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setSubmitted(
        `${LEAVE_TYPES[type]} leave requested from ${draft.from} to ${draft.to}`
      )
      setDraft(EMPTY_DRAFT)
      setOpen(false)
    }, 400)
  }

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-4">
      <Button onPress={() => setOpen(true)}>Apply for leave</Button>
      {submitted ? (
        <Typography
          variant="body-14-medium"
          color="text"
          accessibilityLiveRegion="polite"
        >
          {submitted}
        </Typography>
      ) : null}
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        snapPoints={["90%"]}
        dismissible={!submitting}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Apply for leave</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <View className="gap-4 pb-2">
            <Typography variant="body-14" color="text-muted">
              Your manager, Arjun Mehta, is notified when you submit.
            </Typography>
            <View className="gap-2">
              <Typography variant="body-14-medium" color="text">
                Leave type
              </Typography>
              <RadioGroup
                orientation="horizontal"
                value={draft.type}
                onValueChange={(type) => update({ type: type as LeaveType })}
              >
                {Object.entries(LEAVE_TYPES).map(([value, label]) => (
                  <RadioGroup.Item key={value} value={value}>
                    <RadioGroup.Indicator />
                    <RadioGroup.Label>{label}</RadioGroup.Label>
                  </RadioGroup.Item>
                ))}
              </RadioGroup>
              {errors.type ? (
                <Typography variant="caption-12-medium" color="status-rejected">
                  {errors.type}
                </Typography>
              ) : null}
            </View>
            <Field invalid={Boolean(errors.from)}>
              <Field.Label>From</Field.Label>
              <Input
                value={draft.from}
                onChangeText={(from) => update({ from })}
                placeholder="2026-11-12"
              />
              {errors.from ? <Field.Error>{errors.from}</Field.Error> : null}
            </Field>
            <Field invalid={Boolean(errors.to)}>
              <Field.Label>To</Field.Label>
              <Input
                value={draft.to}
                onChangeText={(to) => update({ to })}
                placeholder="2026-11-14"
              />
              {errors.to ? <Field.Error>{errors.to}</Field.Error> : null}
            </Field>
            <Field invalid={Boolean(errors.reason)}>
              <Field.Label>Reason</Field.Label>
              <Input
                value={draft.reason}
                onChangeText={(reason) => update({ reason })}
                placeholder="Sister's wedding in Kochi"
              />
              {errors.reason ? (
                <Field.Error>{errors.reason}</Field.Error>
              ) : null}
            </Field>
          </View>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submitting}
            onPress={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button className="flex-1" loading={submitting} onPress={submit}>
            Submit request
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const ApplyLeaveForm: Story = {
  render: () => <ApplyLeave />,
}

function EditEmergencyContact() {
  const [open, setOpen] = React.useState(false)
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [saved, setSaved] = React.useState("+91 98450 12345")
  const [draft, setDraft] = React.useState(saved)
  const dirty = draft !== saved

  function cancel() {
    if (dirty) setConfirmOpen(true)
    else setOpen(false)
  }

  function discard() {
    setConfirmOpen(false)
    setDraft(saved)
    setOpen(false)
  }

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-4">
      <Typography variant="body-14" color="text">
        {`Emergency contact: ${saved}`}
      </Typography>
      <Button
        variant="secondary"
        onPress={() => {
          setDraft(saved)
          setOpen(true)
        }}
      >
        Edit emergency contact
      </Button>

      <BottomSheet open={open} onOpenChange={setOpen} dismissible={!dirty}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Emergency contact</BottomSheet.Title>
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Field>
            <Field.Label>Phone number</Field.Label>
            <Input
              keyboardType="phone-pad"
              value={draft}
              onChangeText={setDraft}
            />
            <Field.Description>
              People Ops calls this number if something happens at work.
            </Field.Description>
          </Field>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button variant="secondary" className="flex-1" onPress={cancel}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={!dirty}
            onPress={() => {
              setSaved(draft)
              setOpen(false)
            }}
          >
            Save
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>

      <BottomSheet
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        dismissible={false}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Discard your changes?</BottomSheet.Title>
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Typography variant="body-14" color="text-muted">
            The new number hasn&apos;t been saved.
          </Typography>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            variant="secondary"
            className="flex-1"
            onPress={() => setConfirmOpen(false)}
          >
            Keep editing
          </Button>
          <Button variant="destructive" className="flex-1" onPress={discard}>
            Discard
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const UnsavedChangesGuard: Story = {
  render: () => <EditEmergencyContact />,
}

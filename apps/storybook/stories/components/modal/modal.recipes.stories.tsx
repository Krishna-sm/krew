import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { RadioGroup } from "@krew/ui/components/radio-group"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { z } from "zod"
import {
  expectBottomSheet,
  expectWithinViewport,
  mobileViewport,
} from "./modal-fixtures"

const meta = {
  title: "Components/Modal/Recipes",
  component: Modal,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

const LEAVE_TYPES = {
  casual: "Casual",
  sick: "Sick",
  earned: "Earned",
} as const

const leaveSchema = z
  .object({
    type: z.enum(["casual", "sick", "earned"], {
      error: "Pick a leave type",
    }),
    from: z.string().min(1, "Pick a start date"),
    to: z.string().min(1, "Pick an end date"),
    reason: z.string().trim().min(3, "Tell your manager why, briefly"),
  })
  .refine((values) => values.to >= values.from, {
    path: ["to"],
    error: "End date can't be before the start date",
  })

type LeaveValues = z.infer<typeof leaveSchema>

function ApplyLeave() {
  const [open, setOpen] = React.useState(false)
  const [submitted, setSubmitted] = React.useState("")
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeaveValues>({ resolver: zodResolver(leaveSchema) })

  async function submit(values: LeaveValues) {
    await new Promise((resolve) => setTimeout(resolve, 400))
    setSubmitted(
      `${LEAVE_TYPES[values.type]} leave requested from ${values.from} to ${values.to}`
    )
    setOpen(false)
    reset()
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Modal open={open} onOpenChange={setOpen} dismissible={!isSubmitting}>
        <Modal.Trigger asChild>
          <Button>Apply for leave</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <form
            noValidate
            onSubmit={handleSubmit(submit)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <Modal.Header>
              <Modal.Title>Apply for leave</Modal.Title>
              <Modal.Description>
                Your manager, Arjun Mehta, is notified when you submit.
              </Modal.Description>
              <Modal.CloseButton />
            </Modal.Header>
            <Modal.Body>
              <div className="flex flex-col gap-4">
                <Field invalid={Boolean(errors.type)}>
                  <Field.Label>Leave type</Field.Label>
                  <Controller
                    control={control}
                    name="type"
                    render={({ field }) => (
                      <RadioGroup
                        orientation="horizontal"
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        {Object.entries(LEAVE_TYPES).map(([value, label]) => (
                          <RadioGroup.Item key={value} value={value}>
                            <RadioGroup.Indicator />
                            <RadioGroup.Label>{label}</RadioGroup.Label>
                          </RadioGroup.Item>
                        ))}
                      </RadioGroup>
                    )}
                  />
                  {errors.type?.message ? (
                    <Field.Error>{errors.type.message}</Field.Error>
                  ) : null}
                </Field>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field invalid={Boolean(errors.from)}>
                    <Field.Label>From</Field.Label>
                    <Input type="date" {...register("from")} />
                    {errors.from?.message ? (
                      <Field.Error>{errors.from.message}</Field.Error>
                    ) : null}
                  </Field>
                  <Field invalid={Boolean(errors.to)}>
                    <Field.Label>To</Field.Label>
                    <Input type="date" {...register("to")} />
                    {errors.to?.message ? (
                      <Field.Error>{errors.to.message}</Field.Error>
                    ) : null}
                  </Field>
                </div>
                <Field invalid={Boolean(errors.reason)}>
                  <Field.Label>Reason</Field.Label>
                  <Input
                    placeholder="Sister's wedding in Kochi"
                    {...register("reason")}
                  />
                  {errors.reason?.message ? (
                    <Field.Error>{errors.reason.message}</Field.Error>
                  ) : null}
                </Field>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {isSubmitting ? "Submitting…" : "Submit request"}
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal>
      <div role="status">
        {submitted ? (
          <Typography as="p" variant="body-14-medium">
            {submitted}
          </Typography>
        ) : null}
      </div>
    </div>
  )
}

async function submitEmptyForm() {
  await userEvent.click(screen.getByRole("button", { name: "Apply for leave" }))
  const dialog = await screen.findByRole("dialog")
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Submit request" })
  )
  await expect(
    await within(dialog).findByText("Pick a leave type")
  ).toBeInTheDocument()
  await expect(
    within(dialog).getByText("Pick a start date")
  ).toBeInTheDocument()
  await expect(
    within(dialog).getByText("Tell your manager why, briefly")
  ).toBeInTheDocument()
  return dialog
}

async function fillAndSubmit(dialog: HTMLElement) {
  await userEvent.click(within(dialog).getByRole("radio", { name: "Sick" }))
  await userEvent.type(within(dialog).getByLabelText("From"), "2026-11-12")
  await userEvent.type(within(dialog).getByLabelText("To"), "2026-11-10")
  await userEvent.type(
    within(dialog).getByRole("textbox", { name: "Reason" }),
    "Fever, doctor advised rest"
  )
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Submit request" })
  )
  await expect(
    await within(dialog).findByText("End date can't be before the start date")
  ).toBeInTheDocument()

  await userEvent.clear(within(dialog).getByLabelText("To"))
  await userEvent.type(within(dialog).getByLabelText("To"), "2026-11-13")
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Submit request" })
  )
  await userEvent.keyboard("{Escape}")
  await expect(dialog).toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  await expect(screen.getByRole("status")).toHaveTextContent(
    "Sick leave requested from 2026-11-12 to 2026-11-13"
  )
}

export const ApplyLeaveForm: Story = {
  render: () => <ApplyLeave />,
  play: async () => {
    await submitEmptyForm()
  },
}

export const ApplyLeaveFormSubmit: Story = {
  render: () => <ApplyLeave />,
  play: async () => {
    const dialog = await submitEmptyForm()
    await fillAndSubmit(dialog)
  },
}

export const ApplyLeaveFormMobile: Story = {
  globals: mobileViewport,
  render: () => <ApplyLeave />,
  play: async () => {
    const dialog = await submitEmptyForm()
    await expectBottomSheet(dialog)
    await expectWithinViewport(
      within(dialog).getByRole("button", { name: "Submit request" })
    )
  },
}

function EditEmergencyContact() {
  const [open, setOpen] = React.useState(false)
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [saved, setSaved] = React.useState("+91 98450 12345")
  const [draft, setDraft] = React.useState(saved)
  const dirty = draft !== saved

  function requestOpenChange(nextOpen: boolean) {
    if (!nextOpen && dirty) {
      setConfirmOpen(true)
      return
    }
    if (nextOpen) setDraft(saved)
    setOpen(nextOpen)
  }

  function discard() {
    setConfirmOpen(false)
    setDraft(saved)
    setOpen(false)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Typography as="p" variant="body-14">
        Emergency contact: {saved}
      </Typography>
      <Modal open={open} onOpenChange={requestOpenChange}>
        <Modal.Trigger asChild>
          <Button variant="secondary">Edit emergency contact</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Emergency contact</Modal.Title>
            <Modal.Description>
              People Ops calls this number if something happens at work.
            </Modal.Description>
            <Modal.CloseButton />
          </Modal.Header>
          <Modal.Body>
            <Field>
              <Field.Label>Phone number</Field.Label>
              <Input
                type="tel"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
            </Field>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => requestOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={!dirty}
              onClick={() => {
                setSaved(draft)
                setOpen(false)
              }}
            >
              Save
            </Button>
          </Modal.Footer>

          <Modal
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            dismissible={false}
          >
            <Modal.Backdrop />
            <Modal.Content>
              <Modal.Header>
                <Modal.Title>Discard your changes?</Modal.Title>
                <Modal.Description>
                  The new number hasn&apos;t been saved.
                </Modal.Description>
              </Modal.Header>
              <Modal.Footer>
                <Button
                  variant="secondary"
                  onClick={() => setConfirmOpen(false)}
                >
                  Keep editing
                </Button>
                <Button variant="destructive" onClick={discard}>
                  Discard
                </Button>
              </Modal.Footer>
            </Modal.Content>
          </Modal>
        </Modal.Content>
      </Modal>
    </div>
  )
}

async function editAndTryToLeave() {
  await userEvent.click(
    screen.getByRole("button", { name: "Edit emergency contact" })
  )
  const dialog = await screen.findByRole("dialog", {
    name: "Emergency contact",
  })
  const phone = within(dialog).getByRole("textbox", { name: "Phone number" })
  await userEvent.clear(phone)
  await userEvent.type(phone, "+91 99000 54321")

  await userEvent.keyboard("{Escape}")
  const confirm = await screen.findByRole("dialog", {
    name: "Discard your changes?",
  })
  return { dialog, phone, confirm }
}

export const UnsavedChangesGuard: Story = {
  render: () => <EditEmergencyContact />,
  play: async () => {
    const { dialog, phone, confirm } = await editAndTryToLeave()

    await userEvent.keyboard("{Escape}")
    await expect(confirm).toBeInTheDocument()
    await userEvent.click(
      within(confirm).getByRole("button", { name: "Keep editing" })
    )
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Discard your changes?" })
      ).toBeNull()
    )
    await expect(phone).toHaveValue("+91 99000 54321")

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" })
    )
    const again = await screen.findByRole("dialog", {
      name: "Discard your changes?",
    })
    await userEvent.click(
      within(again).getByRole("button", { name: "Discard" })
    )
    await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0))
    await expect(
      screen.getByText("Emergency contact: +91 98450 12345")
    ).toBeInTheDocument()
  },
}

export const UnsavedChangesGuardMobile: Story = {
  globals: mobileViewport,
  render: () => <EditEmergencyContact />,
  play: async () => {
    const { dialog, confirm } = await editAndTryToLeave()
    await expectBottomSheet(dialog)
    await expectBottomSheet(confirm)
  },
}

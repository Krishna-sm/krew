import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { expectBottomSheet, mobileViewport } from "./modal-fixtures"

const meta = {
  title: "Components/Modal/Nested",
  component: Modal,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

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

  function approve() {
    setDecision("Approved")
    setOpen(false)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Modal open={open} onOpenChange={setOpen}>
        <Modal.Trigger asChild>
          <Button>Review leave request</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Priya Raman · Casual leave</Modal.Title>
            <Modal.Description>
              12 to 14 November 2026 · 3 working days
            </Modal.Description>
            <Modal.CloseButton />
          </Modal.Header>
          <Modal.Body>
            <div className="flex flex-col gap-3">
              <Badge variant="warning">
                <Badge.Dot />
                <Badge.Label>Pending your approval</Badge.Label>
              </Badge>
              <Typography as="p" variant="body-14">
                Sister&apos;s wedding in Kochi. I&apos;ll hand over the payroll
                reconciliation to Arjun before I leave.
              </Typography>
              <Typography as="p" variant="caption-12" color="text-muted">
                Casual leave balance after approval: 4 of 12 days.
              </Typography>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Modal open={rejectOpen} onOpenChange={setRejectOpen}>
              <Modal.Trigger asChild>
                <Button variant="secondary">Reject</Button>
              </Modal.Trigger>
              <Modal.Backdrop />
              <Modal.Content>
                <Modal.Header>
                  <Modal.Title>Reject Priya&apos;s request?</Modal.Title>
                  <Modal.Description>
                    Priya sees this reason in the app.
                  </Modal.Description>
                  <Modal.CloseButton />
                </Modal.Header>
                <Modal.Body>
                  <Field>
                    <Field.Label>Reason</Field.Label>
                    <Input
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Quarter-end close needs full team"
                    />
                  </Field>
                </Modal.Body>
                <Modal.Footer>
                  <Button
                    variant="secondary"
                    onClick={() => setRejectOpen(false)}
                  >
                    Keep reviewing
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={reason.trim() === ""}
                    onClick={reject}
                  >
                    Reject request
                  </Button>
                </Modal.Footer>
              </Modal.Content>
            </Modal>
            <Button onClick={approve}>Approve</Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
      <div role="status">
        {decision ? (
          <Typography as="p" variant="body-14-medium">
            {decision}
          </Typography>
        ) : null}
      </div>
    </div>
  )
}

async function openBoth() {
  await userEvent.click(
    screen.getByRole("button", { name: "Review leave request" })
  )
  const parent = await screen.findByRole("dialog", {
    name: "Priya Raman · Casual leave",
  })
  const rejectButton = within(parent).getByRole("button", { name: "Reject" })
  await userEvent.click(rejectButton)
  const child = await screen.findByRole("dialog", {
    name: "Reject Priya's request?",
  })
  return { parent, child, rejectButton }
}

async function expectChildBackdropCoversParent(parent: HTMLElement) {
  const backdrops = screen.getAllByTestId("modal-backdrop")
  await expect(backdrops).toHaveLength(2)
  await waitFor(() => {
    const { left, top } = parent.getBoundingClientRect()
    const stack = document.elementsFromPoint(left + 40, top + 40)
    const childBackdrop = stack.findIndex((el) => el === backdrops[1])
    expect(childBackdrop).toBeGreaterThan(-1)
    expect(childBackdrop).toBeLessThan(stack.indexOf(parent))
  })
}

export const RejectWithReason: Story = {
  render: () => <LeaveRequestReview />,
  play: async () => {
    const { parent, rejectButton } = await openBoth()
    await expectChildBackdropCoversParent(parent)

    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Reject Priya's request?" })
      ).toBeNull()
    )
    await expect(
      screen.getByRole("dialog", { name: "Priya Raman · Casual leave" })
    ).toBeInTheDocument()
    await waitFor(() => expect(rejectButton).toHaveFocus())

    await userEvent.click(rejectButton)
    const child = await screen.findByRole("dialog", {
      name: "Reject Priya's request?",
    })
    const confirm = within(child).getByRole("button", {
      name: "Reject request",
    })
    await expect(confirm).toBeDisabled()
    await userEvent.type(
      within(child).getByRole("textbox", { name: "Reason" }),
      "Quarter-end close"
    )
    await expect(confirm).toBeEnabled()
  },
}

export const RejectWithReasonMobile: Story = {
  globals: mobileViewport,
  render: () => <LeaveRequestReview />,
  play: async () => {
    const { parent, child } = await openBoth()
    await expectBottomSheet(parent)
    await expectBottomSheet(child)
    await expectChildBackdropCoversParent(parent)

    await userEvent.type(
      within(child).getByRole("textbox", { name: "Reason" }),
      "Quarter-end close"
    )
    await userEvent.click(
      within(child).getByRole("button", { name: "Reject request" })
    )
    await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0))
    await expect(screen.getByRole("status")).toHaveTextContent(
      "Rejected: Quarter-end close"
    )
  },
}

import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"
import {
  expectBottomSheet,
  expectWithinViewport,
  landscapePhoneViewport,
  landscapePhoneViewportOptions,
  mobileViewport,
} from "./modal-fixtures"

const meta = {
  title: "Components/Modal/Resilience",
  component: Modal,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

function ReimbursementClaim() {
  return (
    <Modal>
      <Modal.Trigger asChild>
        <Button variant="secondary">Open claim</Button>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>
            Reimbursement claim from Venkata Subramaniam Ramakrishnan Iyer for
            the Bengaluru to Hyderabad client offsite
          </Modal.Title>
          <Modal.Description>
            Submitted by
            venkata.subramaniam.ramakrishnan.iyer@finance-operations.krew.example
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>
        <Modal.Body>
          <div className="flex flex-col gap-3">
            <Badge variant="info">
              <Badge.Dot />
              <Badge.Label>Awaiting finance review</Badge.Label>
            </Badge>
            <Typography as="p" variant="body-14">
              Receipt ID:
              KRW-REIMB-2026-10-BLR-HYD-OFFSITE-000004812-TRAVEL-LODGING-MEALS
            </Typography>
            <Typography as="p" variant="body-14" color="text-muted">
              ₹48,250.00 across flights, two nights at the hotel and team meals.
            </Typography>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary">Ask for details</Button>
          <Button>Approve claim</Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

async function longContentStaysInside() {
  await userEvent.click(screen.getByRole("button", { name: "Open claim" }))
  const dialog = await screen.findByRole("dialog")
  await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth)

  const title = within(dialog).getByRole("heading")
  const close = within(dialog).getByRole("button", { name: "Close" })
  await expect(title.getBoundingClientRect().right).toBeLessThanOrEqual(
    close.getBoundingClientRect().left
  )
  return dialog
}

export const LongUnbrokenContent: Story = {
  render: () => <ReimbursementClaim />,
  play: async () => {
    await longContentStaysInside()
  },
}

export const LongUnbrokenContentMobile: Story = {
  globals: mobileViewport,
  render: () => <ReimbursementClaim />,
  play: async () => {
    const dialog = await longContentStaysInside()
    await expectBottomSheet(dialog)
  },
}

type Payslip =
  | { state: "loading" }
  | { state: "failed" }
  | { state: "loaded"; net: string; gross: string; deductions: string }

function PayslipPreview({ failFirst = false }: { failFirst?: boolean }) {
  const [payslip, setPayslip] = React.useState<Payslip>({ state: "loading" })
  const attempts = React.useRef(0)

  function load() {
    setPayslip({ state: "loading" })
    attempts.current += 1
    const fails = failFirst && attempts.current === 1
    setTimeout(() => {
      setPayslip(
        fails
          ? { state: "failed" }
          : {
              state: "loaded",
              net: "₹1,42,380",
              gross: "₹1,68,000",
              deductions: "₹25,620",
            }
      )
    }, 500)
  }

  return (
    <Modal
      onOpenChange={(open) => {
        if (open) load()
      }}
    >
      <Modal.Trigger asChild>
        <Button variant="secondary">View October payslip</Button>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Payslip · October 2026</Modal.Title>
          <Modal.Description>Credited on 31 October 2026</Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>
        <Modal.Body aria-busy={payslip.state === "loading"}>
          {payslip.state === "loading" ? (
            <div className="flex flex-col gap-3" data-testid="payslip-loading">
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="80%" />
              <Skeleton variant="text" width="40%" />
            </div>
          ) : payslip.state === "failed" ? (
            <div role="alert" className="flex flex-col items-start gap-3 py-2">
              <div className="flex items-center gap-2">
                <Icon
                  name="WarningCircle"
                  size="sm"
                  className="text-status-rejected"
                />
                <Typography as="p" variant="body-14-medium">
                  Couldn&apos;t load your payslip.
                </Typography>
              </div>
              <Typography as="p" variant="caption-12" color="text-muted">
                The payroll service didn&apos;t answer. Your data is safe.
              </Typography>
              <Button size="sm" variant="secondary" onClick={load}>
                <Icon name="ArrowsClockwise" size="sm" />
                Try again
              </Button>
            </div>
          ) : (
            <dl className="grid grid-cols-2 gap-y-3">
              <Typography as="dt" variant="body-14" color="text-muted">
                Gross pay
              </Typography>
              <Typography as="dd" variant="body-14" className="text-right">
                {payslip.gross}
              </Typography>
              <Typography as="dt" variant="body-14" color="text-muted">
                Deductions
              </Typography>
              <Typography as="dd" variant="body-14" className="text-right">
                {payslip.deductions}
              </Typography>
              <Typography as="dt" variant="body-14-medium">
                Net pay
              </Typography>
              <Typography
                as="dd"
                variant="body-14-medium"
                className="text-right"
              >
                {payslip.net}
              </Typography>
            </dl>
          )}
        </Modal.Body>
      </Modal.Content>
    </Modal>
  )
}

async function loadsThenShowsPayslip() {
  await userEvent.click(
    screen.getByRole("button", { name: "View October payslip" })
  )
  const dialog = await screen.findByRole("dialog")
  await expect(
    within(dialog).getByTestId("payslip-loading")
  ).toBeInTheDocument()
  await expect(await within(dialog).findByText("₹1,42,380")).toBeVisible()
  await expect(
    within(dialog).queryByTestId("payslip-loading")
  ).not.toBeInTheDocument()
  return dialog
}

export const LoadingState: Story = {
  render: () => <PayslipPreview />,
  play: async () => {
    await loadsThenShowsPayslip()
  },
}

export const LoadingStateMobile: Story = {
  globals: mobileViewport,
  render: () => <PayslipPreview />,
  play: async () => {
    const dialog = await loadsThenShowsPayslip()
    await expectBottomSheet(dialog)
  },
}

async function failsThenRetries() {
  await userEvent.click(
    screen.getByRole("button", { name: "View October payslip" })
  )
  const dialog = await screen.findByRole("dialog")
  const alert = await within(dialog).findByRole("alert")
  await expect(alert).toHaveTextContent("Couldn't load your payslip.")

  await userEvent.click(
    within(dialog).getByRole("button", { name: "Try again" })
  )
  await expect(await within(dialog).findByText("₹1,42,380")).toBeVisible()
  await expect(within(dialog).queryByRole("alert")).toBeNull()
  return dialog
}

export const LoadFailsThenRetries: Story = {
  render: () => <PayslipPreview failFirst />,
  play: async () => {
    await failsThenRetries()
  },
}

export const LoadFailsThenRetriesMobile: Story = {
  globals: mobileViewport,
  render: () => <PayslipPreview failFirst />,
  play: async () => {
    const dialog = await failsThenRetries()
    await expectBottomSheet(dialog)
  },
}

function RunPayroll() {
  const [open, setOpen] = React.useState(false)
  const [running, setRunning] = React.useState(false)
  const [result, setResult] = React.useState("")

  function run() {
    setRunning(true)
    setTimeout(() => {
      setRunning(false)
      setOpen(false)
      setResult("October payroll queued for 214 people")
    }, 800)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Modal open={open} onOpenChange={setOpen} dismissible={!running}>
        <Modal.Trigger asChild>
          <Button>Run October payroll</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Run payroll for 214 people?</Modal.Title>
            <Modal.Description>
              Salaries are credited on 31 October. This can&apos;t be undone
              once the bank accepts the file.
            </Modal.Description>
          </Modal.Header>
          <Modal.Footer>
            <Button
              variant="secondary"
              disabled={running}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button loading={running} onClick={run}>
              {running ? "Sending to bank…" : "Run payroll"}
            </Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
      <div role="status">
        {result ? (
          <Typography as="p" variant="body-14-medium">
            {result}
          </Typography>
        ) : null}
      </div>
    </div>
  )
}

async function startPayroll() {
  await userEvent.click(
    screen.getByRole("button", { name: "Run October payroll" })
  )
  const dialog = await screen.findByRole("dialog")
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Run payroll" })
  )
  await expect(
    within(dialog).getByRole("button", { name: "Sending to bank…" })
  ).toBeDisabled()
  return dialog
}

async function dismissIsBlockedUntilSaved() {
  await userEvent.keyboard("{Escape}")
  await userEvent.click(screen.getByTestId("modal-backdrop"))
  await expect(screen.getByRole("dialog")).toBeInTheDocument()

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  await expect(screen.getByRole("status")).toHaveTextContent(
    "October payroll queued for 214 people"
  )
}

export const BlocksDismissWhileSaving: Story = {
  render: () => <RunPayroll />,
  play: async () => {
    await startPayroll()
    await dismissIsBlockedUntilSaved()
  },
}

export const BlocksDismissWhileSavingMobile: Story = {
  globals: mobileViewport,
  render: () => <RunPayroll />,
  play: async () => {
    const dialog = await startPayroll()
    await expectBottomSheet(dialog)
    await dismissIsBlockedUntilSaved()
  },
}

async function openAndCloseRapidly() {
  const trigger = screen.getByRole("button", {
    name: "View October payslip",
  })
  for (let i = 0; i < 5; i += 1) {
    await userEvent.click(trigger)
    await userEvent.keyboard("{Escape}")
  }
  await userEvent.click(trigger)
  const dialog = await screen.findByRole("dialog")
  await expect(screen.getAllByRole("dialog")).toHaveLength(1)
  await waitFor(() =>
    expect(screen.getAllByTestId("modal-backdrop")).toHaveLength(1)
  )
  await expect(await screen.findByText("₹1,42,380")).toBeVisible()
  return dialog
}

export const RapidOpenAndClose: Story = {
  render: () => <PayslipPreview />,
  play: async () => {
    await openAndCloseRapidly()
  },
}

export const RapidOpenAndCloseMobile: Story = {
  globals: mobileViewport,
  render: () => <PayslipPreview />,
  play: async () => {
    const dialog = await openAndCloseRapidly()
    await expectBottomSheet(dialog)
    await expect(screen.getAllByTestId("modal-drag-handle")).toHaveLength(1)
  },
}

function UpdateBankDetails() {
  return (
    <Modal>
      <Modal.Trigger asChild>
        <Button variant="secondary">Update bank details</Button>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Bank details</Modal.Title>
          <Modal.Description>
            Changes apply from the next payroll run.
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>
        <Modal.Body data-testid="bank-body">
          <div className="flex flex-col gap-4">
            <Field>
              <Field.Label>Account holder</Field.Label>
              <Input defaultValue="Meera Iyer" />
            </Field>
            <Field>
              <Field.Label>Account number</Field.Label>
              <Input inputMode="numeric" defaultValue="50100234567891" />
            </Field>
            <Field>
              <Field.Label>IFSC</Field.Label>
              <Input defaultValue="HDFC0000123" />
            </Field>
            <Field>
              <Field.Label>Branch</Field.Label>
              <Input defaultValue="Koramangala, Bengaluru" />
            </Field>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button>Save bank details</Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

export const ShortLandscapePhone: Story = {
  globals: landscapePhoneViewport,
  parameters: landscapePhoneViewportOptions,
  render: () => <UpdateBankDetails />,
  play: async () => {
    await userEvent.click(
      screen.getByRole("button", { name: "Update bank details" })
    )
    const dialog = await screen.findByRole("dialog")
    await expect(window.innerHeight).toBeLessThan(400)
    await expectBottomSheet(dialog)
    await expect(dialog.getBoundingClientRect().height).toBeLessThanOrEqual(
      window.innerHeight * 0.85 + 1
    )
    const body = within(dialog).getByTestId("bank-body")
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
    await expectWithinViewport(
      within(dialog).getByRole("button", { name: "Save bank details" })
    )
  },
}

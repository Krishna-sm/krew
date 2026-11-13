import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { Badge } from "./badge"
import { BottomSheet } from "./bottom-sheet"
import { Button } from "./button"
import { Field } from "./field"
import { Icon } from "./icon"
import { Input } from "./input"
import { Skeleton } from "./skeleton"
import { Typography } from "./typography"

const meta = {
  title: "Components/BottomSheet/Resilience",
  component: BottomSheet,
  args: {
    open: false,
  },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

function ReimbursementClaim() {
  const [open, setOpen] = React.useState(false)
  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Open claim
      </Button>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>
            Reimbursement claim from Venkata Subramaniam Ramakrishnan Iyer for
            the Bengaluru to Hyderabad client offsite
          </BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <View className="items-start gap-3 pb-2">
            <Badge variant="info" dot label="Awaiting finance review" />
            <Typography variant="body-14" color="text-muted">
              Submitted by
              venkata.subramaniam.ramakrishnan.iyer@finance-operations.krew.example
            </Typography>
            <Typography variant="body-14" color="text">
              Receipt ID:
              KRW-REIMB-2026-10-BLR-HYD-OFFSITE-000004812-TRAVEL-LODGING-MEALS
            </Typography>
            <Typography variant="body-14" color="text-muted">
              ₹48,250.00 across flights, two nights at the hotel and team meals.
            </Typography>
          </View>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button variant="secondary" className="flex-1">
            Ask for details
          </Button>
          <Button className="flex-1">Approve claim</Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const LongUnbrokenContent: Story = {
  render: () => <ReimbursementClaim />,
}

type Payslip =
  | { state: "loading" }
  | { state: "failed" }
  | { state: "loaded"; net: string; gross: string; deductions: string }

function PayslipRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-1">
      <Typography variant="body-14" color="text-muted">
        {label}
      </Typography>
      <Typography variant="body-14" color="text">
        {value}
      </Typography>
    </View>
  )
}

function PayslipPreview({ failFirst = false }: { failFirst?: boolean }) {
  const [open, setOpen] = React.useState(false)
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
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button
        variant="secondary"
        onPress={() => {
          setOpen(true)
          load()
        }}
      >
        View October payslip
      </Button>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Payslip · October 2026</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          {payslip.state === "loading" ? (
            <View
              className="gap-3 pb-2"
              accessibilityLabel="Loading payslip"
              accessibilityState={{ busy: true }}
            >
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="80%" />
              <Skeleton variant="text" width="40%" />
            </View>
          ) : payslip.state === "failed" ? (
            <View
              className="items-start gap-3 pb-2"
              accessibilityLiveRegion="assertive"
            >
              <View className="flex-row items-center gap-2">
                <Icon name="WarningCircle" size="sm" color="status-rejected" />
                <Typography variant="body-14-medium" color="text">
                  Couldn&apos;t load your payslip.
                </Typography>
              </View>
              <Typography variant="caption-12" color="text-muted">
                The payroll service didn&apos;t answer. Your data is safe.
              </Typography>
              <Button size="sm" variant="secondary" onPress={load}>
                Try again
              </Button>
            </View>
          ) : (
            <View className="pb-2">
              <PayslipRow label="Gross pay" value={payslip.gross} />
              <PayslipRow label="Deductions" value={payslip.deductions} />
              <PayslipRow label="Net pay" value={payslip.net} />
              <Typography variant="caption-12" color="text-muted">
                Credited on 31 October 2026
              </Typography>
            </View>
          )}
        </BottomSheet.Body>
      </BottomSheet>
    </View>
  )
}

export const LoadingState: Story = {
  render: () => <PayslipPreview />,
}

export const LoadFailsThenRetries: Story = {
  render: () => <PayslipPreview failFirst />,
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
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-4">
      <Button onPress={() => setOpen(true)}>Run October payroll</Button>
      {result ? (
        <Typography
          variant="body-14-medium"
          color="text"
          accessibilityLiveRegion="polite"
        >
          {result}
        </Typography>
      ) : null}
      <BottomSheet open={open} onOpenChange={setOpen} dismissible={!running}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Run payroll for 214 people?</BottomSheet.Title>
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Typography variant="body-14" color="text-muted">
            Salaries are credited on 31 October. This can&apos;t be undone once
            the bank accepts the file.
          </Typography>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={running}
            onPress={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button className="flex-1" loading={running} onPress={run}>
            Run payroll
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const BlocksDismissWhileSaving: Story = {
  render: () => <RunPayroll />,
}

function RapidToggle() {
  const [open, setOpen] = React.useState(false)
  const [toggles, setToggles] = React.useState(0)

  function stress() {
    for (let i = 0; i <= 10; i += 1) {
      setTimeout(() => {
        setOpen(i % 2 === 0)
        setToggles(i + 1)
      }, i * 60)
    }
  }

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-4">
      <Button onPress={stress}>Open and close 11 times</Button>
      <Typography variant="caption-12" color="text-muted">
        {`${toggles} toggles · ends open with one sheet and one backdrop`}
      </Typography>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Shift swap with Rohan Das</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Typography variant="body-14" color="text">
            Thursday 29 October, 14:00 to 22:00, Support desk.
          </Typography>
        </BottomSheet.Body>
      </BottomSheet>
    </View>
  )
}

export const RapidOpenAndClose: Story = {
  render: () => <RapidToggle />,
}

function UpdateBankDetails() {
  const [open, setOpen] = React.useState(false)
  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Update bank details
      </Button>
      <BottomSheet open={open} onOpenChange={setOpen} snapPoints={["50%"]}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Bank details</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <View className="gap-4 pb-2">
            <Field>
              <Field.Label>Account holder</Field.Label>
              <Input defaultValue="Meera Iyer" />
            </Field>
            <Field>
              <Field.Label>Account number</Field.Label>
              <Input keyboardType="number-pad" defaultValue="50100234567891" />
            </Field>
            <Field>
              <Field.Label>IFSC</Field.Label>
              <Input autoCapitalize="characters" defaultValue="HDFC0000123" />
            </Field>
            <Field>
              <Field.Label>Branch</Field.Label>
              <Input defaultValue="Koramangala, Bengaluru" />
            </Field>
          </View>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button className="flex-1" onPress={() => setOpen(false)}>
            Save bank details
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const ShortSheetWithForm: Story = {
  render: () => <UpdateBankDetails />,
}

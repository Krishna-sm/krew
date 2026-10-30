import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { InputGroup } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { RadioGroup } from "@krew/ui/components/radio-group"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"
import {
  ATTENDANCE_BADGE,
  expectBottomSheet,
  expectWithinViewport,
  makeEmployees,
  mobileViewport,
} from "./modal-fixtures"

const meta = {
  title: "Components/Modal/Large data",
  component: Modal,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

const team = makeEmployees(120)
const directory = makeEmployees(400)

function TeamAttendance() {
  const [open, setOpen] = React.useState(false)
  const present = team.filter((person) => person.checkIn).length

  return (
    <Modal open={open} onOpenChange={setOpen}>
      <Modal.Trigger asChild>
        <Button variant="secondary">Today&apos;s attendance</Button>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Attendance · 26 October 2026</Modal.Title>
          <Modal.Description>
            {present} of {team.length} people checked in
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>
        <Modal.Body data-testid="attendance-body">
          <ul className="flex flex-col divide-y divide-border">
            {team.map((person) => {
              const badge = ATTENDANCE_BADGE[person.status]
              return (
                <li
                  key={person.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 flex-col">
                    <Typography as="span" variant="body-14-medium">
                      {person.name}
                    </Typography>
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                    >
                      {person.team} · {person.checkIn ?? "No check-in"}
                    </Typography>
                  </div>
                  <Badge variant={badge.variant}>
                    <Badge.Dot />
                    <Badge.Label>{badge.label}</Badge.Label>
                  </Badge>
                </li>
              )
            })}
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary">Export CSV</Button>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

async function scrollsInsideTheModal() {
  await userEvent.click(
    screen.getByRole("button", { name: "Today's attendance" })
  )
  const dialog = await screen.findByRole("dialog")
  const body = within(dialog).getByTestId("attendance-body")
  await expect(within(body).getAllByRole("listitem")).toHaveLength(120)
  await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
  await expectWithinViewport(
    within(dialog).getByRole("button", { name: "Done" })
  )

  body.scrollTop = body.scrollHeight
  const last = within(body).getAllByRole("listitem").at(-1)
  await waitFor(() => {
    const bodyRect = body.getBoundingClientRect()
    expect(last?.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      bodyRect.bottom + 1
    )
  })
  return dialog
}

export const TeamAttendanceList: Story = {
  render: () => <TeamAttendance />,
  play: async () => {
    await scrollsInsideTheModal()
  },
}

export const TeamAttendanceListMobile: Story = {
  globals: mobileViewport,
  render: () => <TeamAttendance />,
  play: async () => {
    const dialog = await scrollsInsideTheModal()
    await expectBottomSheet(dialog)
  },
}

function AssignApprover() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState("")
  const [assigned, setAssigned] = React.useState("")

  const matches = directory.filter((person) =>
    `${person.name} ${person.team} ${person.id}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  )
  const approver = directory.find((person) => person.id === selected)

  return (
    <div className="flex flex-col items-center gap-3">
      <Modal open={open} onOpenChange={setOpen}>
        <Modal.Trigger asChild>
          <Button>Assign approver</Button>
        </Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Assign leave approver</Modal.Title>
            <Modal.Description>
              Search {directory.length} people by name, team or employee ID.
            </Modal.Description>
            <Modal.CloseButton />
          </Modal.Header>
          <div className="px-5 pb-2">
            <InputGroup>
              <InputGroup.Prefix>
                <Icon name="Search" size="sm" className="text-text-muted" />
              </InputGroup.Prefix>
              <InputGroup.Input
                aria-label="Search people"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Meera, Finance or EMP-0042"
              />
            </InputGroup>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-2"
              aria-live="polite"
            >
              {matches.length} {matches.length === 1 ? "match" : "matches"}
            </Typography>
          </div>
          <Modal.Body>
            {matches.length === 0 ? (
              <Typography
                as="p"
                variant="body-14"
                color="text-muted"
                className="py-8 text-center"
              >
                No one matches &ldquo;{query}&rdquo;.
              </Typography>
            ) : (
              <RadioGroup
                aria-label="Approver"
                value={selected}
                onValueChange={setSelected}
                className="gap-0"
              >
                {matches.map((person) => (
                  <RadioGroup.Item
                    key={person.id}
                    value={person.id}
                    className="py-2"
                  >
                    <RadioGroup.Indicator />
                    <RadioGroup.Label>
                      {person.name} · {person.team} · {person.id}
                    </RadioGroup.Label>
                  </RadioGroup.Item>
                ))}
              </RadioGroup>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!approver}
              onClick={() => {
                setAssigned(approver?.name ?? "")
                setOpen(false)
              }}
            >
              Assign
            </Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
      <div role="status">
        {assigned ? (
          <Typography as="p" variant="body-14-medium">
            {assigned} now approves your leave.
          </Typography>
        ) : null}
      </div>
    </div>
  )
}

async function searchAndPick() {
  await userEvent.click(screen.getByRole("button", { name: "Assign approver" }))
  const dialog = await screen.findByRole("dialog")
  await expect(within(dialog).getAllByRole("radio")).toHaveLength(400)

  const search = within(dialog).getByRole("textbox", { name: "Search people" })
  await userEvent.type(search, "zzz")
  await expect(within(dialog).getByText(/No one matches/)).toBeInTheDocument()

  await userEvent.clear(search)
  await userEvent.type(search, "Meera Iyer")
  const [first] = within(dialog).getAllByRole("radio")
  await expect(within(dialog).getAllByRole("radio")).toHaveLength(1)
  if (first) await userEvent.click(first)
  await expect(
    within(dialog).getByRole("button", { name: "Assign" })
  ).toBeEnabled()
  return dialog
}

export const SearchablePeoplePicker: Story = {
  render: () => <AssignApprover />,
  play: async () => {
    await searchAndPick()
  },
}

export const SearchablePeoplePickerMobile: Story = {
  globals: mobileViewport,
  render: () => <AssignApprover />,
  play: async () => {
    const dialog = await searchAndPick()
    await expectBottomSheet(dialog)
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Assign" })
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(screen.getByRole("status")).toHaveTextContent(
      "Meera Iyer now approves your leave."
    )
  },
}

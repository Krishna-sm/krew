import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { Badge } from "./badge"
import { BottomSheet } from "./bottom-sheet"
import { ATTENDANCE_BADGE, makeEmployees } from "./bottom-sheet.fixtures"
import { Button } from "./button"
import { Icon } from "./icon"
import { InputGroup } from "./input"
import { RadioGroup } from "./radio-group"
import { Typography } from "./typography"

const meta = {
  title: "Components/BottomSheet/Large data",
  component: BottomSheet,
  args: {
    open: false,
  },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

const team = makeEmployees(120)
const directory = makeEmployees(400)

function TeamAttendance() {
  const [open, setOpen] = React.useState(false)
  const present = team.filter((person) => person.checkIn).length

  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Today&apos;s attendance
      </Button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        snapPoints={["60%", "90%"]}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Attendance · 26 October 2026</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Typography variant="caption-12" color="text-muted">
            {`${present} of ${team.length} people checked in`}
          </Typography>
          {team.map((person) => {
            const badge = ATTENDANCE_BADGE[person.status]
            return (
              <View
                key={person.id}
                className="flex-row items-center justify-between gap-3 border-b border-border py-3"
              >
                <View className="flex-1">
                  <Typography variant="body-14-medium" color="text">
                    {person.name}
                  </Typography>
                  <Typography variant="caption-12" color="text-muted">
                    {`${person.team} · ${person.checkIn ?? "No check-in"}`}
                  </Typography>
                </View>
                <Badge variant={badge.variant} dot label={badge.label} />
              </View>
            )
          })}
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button variant="secondary" className="flex-1">
            Export CSV
          </Button>
          <Button className="flex-1" onPress={() => setOpen(false)}>
            Done
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const TeamAttendanceList: Story = {
  render: () => <TeamAttendance />,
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
    <View className="flex-1 items-center justify-center gap-3 bg-bg p-4">
      <Button onPress={() => setOpen(true)}>Assign approver</Button>
      {assigned ? (
        <Typography
          variant="body-14-medium"
          color="text"
          accessibilityLiveRegion="polite"
        >
          {`${assigned} now approves your leave.`}
        </Typography>
      ) : null}
      <BottomSheet open={open} onOpenChange={setOpen} snapPoints={["90%"]}>
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Assign leave approver</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <View className="gap-2 px-5 pb-2">
          <InputGroup>
            <InputGroup.Prefix>
              <Icon name="Search" size="sm" color="text-muted" />
            </InputGroup.Prefix>
            <InputGroup.Input
              accessibilityLabel="Search people"
              value={query}
              onChangeText={setQuery}
              placeholder="Meera, Finance or EMP-0042"
            />
          </InputGroup>
          <Typography
            variant="caption-12"
            color="text-muted"
            accessibilityLiveRegion="polite"
          >
            {`${matches.length} ${matches.length === 1 ? "match" : "matches"}`}
          </Typography>
        </View>
        <BottomSheet.Body>
          {matches.length === 0 ? (
            <Typography
              variant="body-14"
              color="text-muted"
              className="py-8 text-center"
            >
              {`No one matches “${query}”.`}
            </Typography>
          ) : (
            <RadioGroup value={selected} onValueChange={setSelected}>
              {matches.map((person) => (
                <RadioGroup.Item key={person.id} value={person.id}>
                  <RadioGroup.Indicator />
                  <RadioGroup.Label>
                    {`${person.name} · ${person.team} · ${person.id}`}
                  </RadioGroup.Label>
                </RadioGroup.Item>
              ))}
            </RadioGroup>
          )}
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            variant="secondary"
            className="flex-1"
            onPress={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={!approver}
            onPress={() => {
              setAssigned(approver?.name ?? "")
              setOpen(false)
            }}
          >
            Assign
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

export const SearchablePeoplePicker: Story = {
  render: () => <AssignApprover />,
}

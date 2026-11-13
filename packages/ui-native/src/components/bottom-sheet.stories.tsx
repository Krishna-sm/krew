import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { BottomSheet, type BottomSheetProps } from "./bottom-sheet"
import { Button } from "./button"
import { Typography } from "./typography"

const meta = {
  title: "Components/BottomSheet",
  component: BottomSheet,
  args: {
    open: false,
  },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

type DemoProps = Omit<BottomSheetProps, "open" | "onOpenChange"> & {
  trigger: string
}

function SheetDemo({ trigger, children, ...props }: DemoProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button onPress={() => setOpen(true)}>
        <Button.Label>{trigger}</Button.Label>
      </Button>
      <BottomSheet {...props} open={open} onOpenChange={setOpen}>
        {children}
      </BottomSheet>
    </View>
  )
}

const LEAVE_TYPES = [
  "Casual leave",
  "Sick leave",
  "Earned leave",
  "Work from home",
  "Compensatory off",
]

export const Default: Story = {
  render: () => (
    <SheetDemo trigger="Pick leave type">
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />
      <BottomSheet.Header>
        <BottomSheet.Title>Leave type</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>
      <BottomSheet.Body>
        <View className="gap-1 pb-2">
          {LEAVE_TYPES.map((type) => (
            <View key={type} className="border-b border-border py-3">
              <Typography variant="body-14" color="text">
                {type}
              </Typography>
            </View>
          ))}
        </View>
      </BottomSheet.Body>
    </SheetDemo>
  ),
}

export const SnapPoints: Story = {
  render: () => (
    <SheetDemo
      trigger="Open at 25 / 50 / 90%"
      snapPoints={["25%", "50%", "90%"]}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />
      <BottomSheet.Header>
        <BottomSheet.Title>Drag between snap points</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>
      <BottomSheet.Body>
        <Typography variant="body-14" color="text-muted">
          Drag the handle up to 50% and 90%. Each snap plays a light haptic.
          Drag more than 120px below 25%, or flick down, to close.
        </Typography>
      </BottomSheet.Body>
    </SheetDemo>
  ),
}

export const Scrollable: Story = {
  render: () => (
    <SheetDemo trigger="Read leave policy" snapPoints={["50%", "90%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />
      <BottomSheet.Header>
        <BottomSheet.Title>Leave policy</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>
      <BottomSheet.Body>
        <View className="gap-4">
          {Array.from({ length: 16 }, (_, i) => (
            <Typography key={i} variant="body-14" color="text">
              {i + 1}. Casual leave must be applied at least one working day in
              advance. Sick leave of more than two consecutive days needs a
              medical certificate uploaded within a week of rejoining.
            </Typography>
          ))}
        </View>
      </BottomSheet.Body>
    </SheetDemo>
  ),
}

export const WithFooter: Story = {
  render: () => <FooterDemo />,
}

function FooterDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button onPress={() => setOpen(true)}>
        <Button.Label>Filter requests</Button.Label>
      </Button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        snapPoints={["60%"]}
        dismissible={false}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Filters</BottomSheet.Title>
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Typography variant="body-14" color="text-muted">
            Not dismissible: dragging down and tapping the backdrop are
            disabled. Use the footer actions to close.
          </Typography>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button
            variant="secondary"
            className="flex-1"
            onPress={() => setOpen(false)}
          >
            <Button.Label>Reset</Button.Label>
          </Button>
          <Button className="flex-1" onPress={() => setOpen(false)}>
            <Button.Label>Apply</Button.Label>
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </View>
  )
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent } from "storybook/test"

import { Field } from "../../components/field"
import { InputOTPGroup, InputOTPSlot } from "../../components/otp-input"
import { Typography } from "../../components/typography"
import { useInputOTPGroup } from "./use-input-otp-group"

// Reads the group's resolved state, the way InputOTPSlot does to style
// itself and to autofocus the first slot.
function GroupState() {
  const group = useInputOTPGroup()
  return (
    <Typography
      as="pre"
      variant="caption-12"
      color="text-muted"
      data-testid="otp-group-state"
      className="rounded-card bg-surface p-3 font-mono"
    >
      {group === null ? "null" : JSON.stringify(group, null, 2)}
    </Typography>
  )
}

const meta = {
  title: "Hooks/useInputOTPGroup",
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="flex max-w-sm flex-col gap-3">
        <Story />
      </div>
    ),
  ],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const readState = (canvasElement: HTMLElement) =>
  JSON.parse(
    canvasElement.querySelector("[data-testid=otp-group-state]")?.textContent ??
      "null"
  )

const slots = [0, 1, 2, 3].map((index) => (
  <InputOTPSlot key={index} index={index} />
))

export const InsideGroup: Story = {
  render: () => (
    <Field id="otp-hook">
      <Field.Label>Verification code</Field.Label>
      <InputOTPGroup length={4} autoFocus>
        {slots}
        <GroupState />
      </InputOTPGroup>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(readState(canvasElement)).toEqual({
      invalid: false,
      disabled: false,
      readOnly: false,
      autoFocus: true,
      type: "number",
    })
    // autoFocus from the group focuses only the first slot.
    const slotInputs = canvas.getAllByRole("textbox")
    await expect(slotInputs).toHaveLength(4)
    await expect(slotInputs[0]).toHaveFocus()
    await userEvent.keyboard("12")
    await expect(slotInputs[2]).toHaveFocus()
  },
}

export const InheritsFieldState: Story = {
  render: () => (
    <Field id="otp-hook" invalid disabled>
      <Field.Label>Verification code</Field.Label>
      <InputOTPGroup length={4} type="text">
        {slots}
        <GroupState />
      </InputOTPGroup>
      <Field.Error>That code has expired.</Field.Error>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(readState(canvasElement)).toEqual({
      invalid: true,
      disabled: true,
      readOnly: false,
      autoFocus: false,
      type: "text",
    })
    for (const slot of canvas.getAllByRole("textbox")) {
      await expect(slot).toBeDisabled()
    }
  },
}

export const OutsideGroup: Story = {
  render: () => <GroupState />,
  play: async ({ canvasElement }) => {
    await expect(readState(canvasElement)).toBeNull()
  },
}

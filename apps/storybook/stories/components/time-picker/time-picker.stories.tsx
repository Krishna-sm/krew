import { Field } from "@krew/ui/components/field"
import {
  TimePicker,
  type TimePickerProps,
} from "@krew/ui/components/time-picker"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test"

const mobileViewport = { viewport: { value: "mobile1" } }
const screen = within(document.body)

function ShiftStart({
  label = "Shift start",
  description,
  error,
  ...props
}: TimePickerProps & {
  label?: string
  description?: string
  error?: string
}) {
  const [value, setValue] = React.useState(props.defaultValue ?? null)
  return (
    <div className="w-80 space-y-3">
      <Field invalid={Boolean(error)} disabled={props.disabled}>
        <Field.Label>{label}</Field.Label>
        <TimePicker {...props} value={value} onValueChange={setValue} />
        {description && <Field.Description>{description}</Field.Description>}
        {error && <Field.Error>{error}</Field.Error>}
      </Field>
      <Typography variant="caption-12" color="text-muted">
        Saved value: {value ?? "none"}
      </Typography>
    </div>
  )
}

const meta = {
  title: "Components/TimePicker",
  component: TimePicker,
  parameters: { layout: "centered" },
  args: { minuteStep: 1, "aria-label": "Shift start" },
  argTypes: {
    minuteStep: { control: "select", options: [1, 5, 10, 15, 30] },
  },
} satisfies Meta<typeof TimePicker>

export default meta
type Story = StoryObj<typeof meta>

const openPicker = async (canvas: ReturnType<typeof within>) => {
  await userEvent.click(canvas.getByRole("button", { name: /Shift start/ }))
  const dialog = await screen.findByRole("dialog")
  await waitFor(() => expect(dialog).toBeVisible())
  return dialog
}

const column = (name: string) => screen.getByRole("spinbutton", { name })

const expectDraft = async (hour: string, minute: string, meridiem: string) => {
  await expect(column("Hour")).toHaveAttribute("aria-valuetext", hour)
  await expect(column("Minute")).toHaveAttribute("aria-valuetext", minute)
  await expect(column("AM/PM")).toHaveAttribute("aria-valuetext", meridiem)
}

const save = async (dialog: HTMLElement) => {
  await userEvent.click(within(dialog).getByRole("button", { name: "Save" }))
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
}

export const Default: Story = {
  render: (args) => (
    <div className="w-80">
      <TimePicker {...args} />
    </div>
  ),
}

export const Empty: Story = {
  render: () => <ShiftStart description="When your first shift begins." />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Shift start/ })
    ).toHaveTextContent("Select a time")
    const dialog = await openPicker(canvas)
    await expect(
      within(dialog).getByRole("heading", { name: "Time" })
    ).toBeVisible()
    await expect(
      within(dialog).getByRole("group", { name: "Time" })
    ).toBeVisible()
    await expectDraft("9 hours", "0 minutes", "AM")
  },
}

export const WithValue: Story = {
  render: () => <ShiftStart defaultValue="09:30" />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Shift start 09:30 AM" })
    ).toBeVisible()
  },
}

export const DisabledField: Story = {
  render: () => <ShiftStart defaultValue="09:30" disabled />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Shift start/ })
    ).toBeDisabled()
  },
}

export const FieldWithError: Story = {
  render: () => <ShiftStart error="Shifts start after 06:00 AM." />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: /Shift start/ })
    await expect(trigger).toHaveAttribute("aria-invalid", "true")
    await expect(trigger).toHaveAccessibleDescription(
      "Shifts start after 06:00 AM."
    )
  },
}

const minuteStepStory = (minuteStep: number, last: string): Story => ({
  render: () => (
    <ShiftStart
      defaultValue="09:30"
      minuteStep={minuteStep}
      description={`Minutes in steps of ${minuteStep}.`}
    />
  ),
  play: async ({ canvas }) => {
    await openPicker(canvas)
    const minute = column("Minute")
    await expect(minute).toHaveAttribute("aria-valuemax", last)
    minute.focus()
    await userEvent.keyboard("{ArrowUp}")
    await expect(minute).toHaveAttribute(
      "aria-valuenow",
      String(30 + minuteStep)
    )
  },
})

export const MinuteStep1 = minuteStepStory(1, "59")
export const MinuteStep5 = minuteStepStory(5, "55")
export const MinuteStep15 = minuteStepStory(15, "45")

export const MinMaxWindow: Story = {
  render: () => (
    <ShiftStart
      defaultValue="17:45"
      min="09:00"
      max="18:00"
      minuteStep={15}
      description="Office hours, 09:00 AM to 06:00 PM."
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    column("Hour").focus()
    await userEvent.keyboard("{ArrowUp}")
    await expectDraft("6 hours", "0 minutes", "PM")
    await userEvent.keyboard("{ArrowUp}")
    await expectDraft("6 hours", "0 minutes", "PM")
    await userEvent.tab()
    await userEvent.keyboard("{ArrowUp}")
    await expectDraft("6 hours", "0 minutes", "PM")
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await expect(column("AM/PM")).toHaveAttribute("aria-valuetext", "AM")
    await expect(column("Hour")).toHaveAttribute("aria-valuetext", "9 hours")
    await save(dialog)
    await expect(canvas.getByText("Saved value: 09:00")).toBeVisible()
  },
}

export const Midnight: Story = {
  render: () => <ShiftStart label="Shift start (night)" defaultValue="00:00" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /12:00 AM/ })).toBeVisible()
    await openPicker(canvas)
    await expectDraft("12 hours", "0 minutes", "AM")
  },
}

export const Noon: Story = {
  render: () => <ShiftStart defaultValue="12:00" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /12:00 PM/ })).toBeVisible()
    await openPicker(canvas)
    await expectDraft("12 hours", "0 minutes", "PM")
  },
}

export const LoopKeyboardAndTyping: Story = {
  render: () => <ShiftStart defaultValue="11:59" />,
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    column("Minute").focus()
    await userEvent.keyboard("{ArrowUp}")
    await expectDraft("11 hours", "0 minutes", "AM")
    await userEvent.keyboard("{ArrowDown}{PageDown}")
    await expect(column("Minute")).toHaveAttribute(
      "aria-valuetext",
      "49 minutes"
    )

    await userEvent.tab({ shift: true })
    await expect(column("Hour")).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}{ArrowUp}")
    await expect(column("Hour")).toHaveAttribute("aria-valuetext", "1 hour")
    await userEvent.keyboard("10")
    await expect(column("Hour")).toHaveAttribute("aria-valuetext", "10 hours")

    await userEvent.tab()
    await userEvent.keyboard("15")
    await userEvent.tab()
    await expect(column("AM/PM")).toHaveFocus()
    await userEvent.keyboard("p")
    await expectDraft("10 hours", "15 minutes", "PM")
    await save(dialog)
    await expect(canvas.getByText("Saved value: 22:15")).toBeVisible()
  },
}

export const WheelAndDrag: Story = {
  render: () => <ShiftStart defaultValue="09:30" />,
  play: async ({ canvas }) => {
    await openPicker(canvas)
    const minute = column("Minute")
    fireEvent.wheel(minute, { deltaY: 80 })
    await expect(minute).toHaveAttribute("aria-valuetext", "32 minutes")

    const hour = column("Hour")
    const { left, top, height } = hour.getBoundingClientRect()
    const x = left + 10
    const y = top + height / 2
    const row = height / 5
    fireEvent.pointerDown(hour, {
      pointerId: 1,
      button: 0,
      clientX: x,
      clientY: y,
    })
    fireEvent.pointerMove(hour, { pointerId: 1, clientX: x, clientY: y - row })
    fireEvent.pointerMove(hour, {
      pointerId: 1,
      clientX: x,
      clientY: y - 2 * row,
    })
    await new Promise((resolve) => setTimeout(resolve, 200))
    fireEvent.pointerUp(hour, {
      pointerId: 1,
      clientX: x,
      clientY: y - 2 * row,
    })
    await expect(hour).toHaveAttribute("aria-valuetext", "11 hours")

    await userEvent.click(within(hour).getByText("10"))
    await expect(hour).toHaveAttribute("aria-valuetext", "10 hours")
  },
}

export const DiscardVersusSave: Story = {
  render: () => <ShiftStart defaultValue="09:00" />,
  play: async ({ canvas }) => {
    let dialog = await openPicker(canvas)
    column("Minute").focus()
    await userEvent.keyboard("30")
    await userEvent.click(within(dialog).getByRole("button", { name: "Close" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(canvas.getByText("Saved value: 09:00")).toBeVisible()

    dialog = await openPicker(canvas)
    await expectDraft("9 hours", "0 minutes", "AM")
    column("Minute").focus()
    await userEvent.keyboard("30")
    await save(dialog)
    await expect(canvas.getByText("Saved value: 09:30")).toBeVisible()
  },
}

export const Mobile: Story = {
  globals: mobileViewport,
  render: () => <ShiftStart defaultValue="09:30" />,
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    await waitFor(() =>
      expect(dialog.getBoundingClientRect().bottom).toBeCloseTo(
        window.innerHeight,
        0
      )
    )
    for (const name of ["Hour", "Minute", "AM/PM"]) {
      const { width } = column(name).getBoundingClientRect()
      await expect(width).toBeGreaterThanOrEqual(44)
    }
  },
}

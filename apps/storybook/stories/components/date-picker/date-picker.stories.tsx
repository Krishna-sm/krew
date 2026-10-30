import {
  DatePicker,
  type DatePickerProps,
} from "@krew/ui/components/date-picker"
import { Field } from "@krew/ui/components/field"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

const TODAY = "2024-12-07"
const mobileViewport = { viewport: { value: "mobile1" } }
const screen = within(document.body)

const isWeekend = (iso: string) => {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay()
  return day === 0 || day === 6
}

function LeaveDate({
  label = "Leave date",
  description,
  error,
  ...props
}: DatePickerProps & {
  label?: string
  description?: string
  error?: string
}) {
  const [value, setValue] = React.useState(props.defaultValue ?? null)
  return (
    <div className="w-80 space-y-3">
      <Field invalid={Boolean(error)} disabled={props.disabled}>
        <Field.Label>{label}</Field.Label>
        <DatePicker
          today={TODAY}
          {...props}
          value={value}
          onValueChange={setValue}
        />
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
  title: "Components/DatePicker",
  component: DatePicker,
  parameters: { layout: "centered" },
  args: { today: TODAY, weekStartsOn: 1, "aria-label": "Leave date" },
  argTypes: {
    weekStartsOn: { control: "inline-radio", options: [1, 0] },
  },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

const openPicker = async (canvas: ReturnType<typeof within>) => {
  await userEvent.click(canvas.getByRole("button", { name: /Leave date/ }))
  const dialog = await screen.findByRole("dialog")
  await waitFor(() => expect(dialog).toBeVisible())
  return dialog
}

const grid = () => screen.getByRole("grid")
const day = (name: RegExp | string) =>
  within(grid()).getByRole("gridcell", { name })

export const Default: Story = {
  render: (args) => (
    <div className="w-80">
      <DatePicker {...args} />
    </div>
  ),
}

export const Empty: Story = {
  render: () => <LeaveDate description="The first day you are away." />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Leave date/ })
    ).toHaveTextContent("Select a date")
    const dialog = await openPicker(canvas)
    await expect(
      within(dialog).getByRole("heading", { name: "Date" })
    ).toBeVisible()
    await expect(
      within(dialog).getByRole("button", { name: "Save" })
    ).toBeDisabled()
  },
}

export const WithValue: Story = {
  render: () => <LeaveDate defaultValue="2024-12-19" />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Leave date 19 Dec 2024" })
    ).toBeVisible()
  },
}

export const DisabledField: Story = {
  render: () => <LeaveDate defaultValue="2024-12-19" disabled />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Leave date/ })
    ).toBeDisabled()
  },
}

export const FieldWithError: Story = {
  render: () => <LeaveDate error="Pick a date after today." />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: /Leave date/ })
    await expect(trigger).toHaveAttribute("aria-invalid", "true")
    await expect(trigger).toHaveAccessibleDescription(
      "Pick a date after today."
    )
  },
}

export const TodaySelected: Story = {
  render: () => <LeaveDate defaultValue={TODAY} />,
  play: async ({ canvas }) => {
    await openPicker(canvas)
    await expect(
      day("Saturday, 7 December 2024, today, selected")
    ).toHaveAttribute("aria-selected", "true")
  },
}

export const TodayNotVisible: Story = {
  render: () => <LeaveDate defaultValue="2025-03-14" />,
  play: async ({ canvas }) => {
    await openPicker(canvas)
    await expect(grid()).toHaveAccessibleName("March 2025")
    await expect(
      within(grid()).queryByRole("gridcell", { name: /today/ })
    ).toBeNull()
  },
}

export const SelectedDayInAnotherMonth: Story = {
  render: () => <LeaveDate defaultValue="2025-01-02" />,
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Previous month" })
    )
    await expect(grid()).toHaveAccessibleName("December 2024")
    await expect(day(/2 January 2025, selected/)).toHaveAttribute(
      "aria-selected",
      "true"
    )
  },
}

export const MinAndMax: Story = {
  render: () => (
    <LeaveDate
      defaultValue="2024-12-10"
      min="2024-12-02"
      max="2025-01-20"
      description="Between 2 December and 20 January."
    />
  ),
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    const inDialog = within(dialog)
    await expect(
      inDialog.getByRole("button", { name: "Previous month" })
    ).toBeDisabled()
    await expect(day(/1 December 2024, unavailable/)).toHaveAttribute(
      "aria-disabled",
      "true"
    )

    await userEvent.click(
      inDialog.getByRole("button", { name: "December, choose month" })
    )
    await expect(
      inDialog.getByRole("button", { name: "November" })
    ).toBeDisabled()

    await userEvent.click(
      inDialog.getByRole("button", { name: "2024, choose year" })
    )
    await expect(inDialog.getByRole("button", { name: "2023" })).toBeDisabled()
    await expect(inDialog.getByRole("button", { name: "2026" })).toBeDisabled()
    await expect(
      inDialog.getByRole("button", { name: "Previous years" })
    ).toBeDisabled()
  },
}

export const WeekendsOff: Story = {
  render: () => (
    <LeaveDate isDateDisabled={isWeekend} description="Weekends are off." />
  ),
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    await userEvent.click(day(/Sunday, 8 December 2024/))
    await expect(day(/Sunday, 8 December 2024, unavailable/)).toHaveAttribute(
      "aria-selected",
      "false"
    )
    await expect(
      within(dialog).getByRole("button", { name: "Save" })
    ).toBeDisabled()
  },
}

export const MonthView: Story = {
  render: () => <LeaveDate defaultValue="2024-12-19" />,
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    const inDialog = within(dialog)
    await userEvent.click(
      inDialog.getByRole("button", { name: "December, choose month" })
    )
    await expect(
      inDialog.getByRole("button", { name: "December" })
    ).toHaveAttribute("aria-pressed", "true")
    await expect(
      inDialog.getByRole("button", { name: "December" })
    ).toHaveFocus()
    await userEvent.click(inDialog.getByRole("button", { name: "March" }))
    await expect(grid()).toHaveAccessibleName("March 2024")
  },
}

export const YearView: Story = {
  render: () => <LeaveDate defaultValue="2024-12-19" />,
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    const inDialog = within(dialog)
    await userEvent.click(
      inDialog.getByRole("button", { name: "2024, choose year" })
    )
    await expect(inDialog.getByText("2014 – 2034")).toBeVisible()
    await userEvent.click(inDialog.getByRole("button", { name: "Next years" }))
    await expect(inDialog.getByText("2035 – 2055")).toBeVisible()
    await userEvent.click(
      inDialog.getByRole("button", { name: "Previous years" })
    )
    await userEvent.click(
      inDialog.getByRole("button", { name: "Previous years" })
    )
    await expect(inDialog.getByText("1993 – 2013")).toBeVisible()
    await userEvent.click(inDialog.getByRole("button", { name: "2010" }))
    await userEvent.click(inDialog.getByRole("button", { name: "June" }))
    await expect(grid()).toHaveAccessibleName("June 2010")
  },
}

export const KeyboardNavigation: Story = {
  render: () => <LeaveDate />,
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    const focusable = grid().querySelector<HTMLElement>('[tabindex="0"]')
    focusable?.focus()
    await expect(document.activeElement).toHaveAccessibleName(
      "Saturday, 7 December 2024, today"
    )

    await userEvent.keyboard("{ArrowRight}{ArrowDown}")
    await expect(document.activeElement).toHaveAccessibleName(
      "Sunday, 15 December 2024"
    )
    await userEvent.keyboard("{Home}")
    await expect(document.activeElement).toHaveAccessibleName(
      "Monday, 9 December 2024"
    )
    await userEvent.keyboard("{End}")
    await expect(document.activeElement).toHaveAccessibleName(
      "Sunday, 15 December 2024"
    )
    await userEvent.keyboard("{PageDown}")
    await expect(grid()).toHaveAccessibleName("January 2025")
    await expect(document.activeElement).toHaveAccessibleName(
      "Wednesday, 15 January 2025"
    )
    await userEvent.keyboard("{PageUp}{ArrowLeft}{Enter}")
    await expect(document.activeElement).toHaveAccessibleName(
      "Saturday, 14 December 2024, selected"
    )
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(canvas.getByText("Saved value: 2024-12-14")).toBeVisible()
  },
}

export const SixWeekMonth: Story = {
  render: () => <LeaveDate defaultValue="2024-03-31" />,
  play: async ({ canvas }) => {
    await openPicker(canvas)
    await expect(day(/Sunday, 31 March 2024/)).toBeVisible()
    await expect(within(grid()).getAllByRole("row")).toHaveLength(7)
  },
}

export const LeapYearFebruary: Story = {
  render: () => <LeaveDate defaultValue="2024-02-29" />,
  play: async ({ canvas }) => {
    await openPicker(canvas)
    await expect(day("Thursday, 29 February 2024, selected")).toBeVisible()
  },
}

export const WeekStartsSundayVsMonday: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <LeaveDate label="Monday first" defaultValue="2024-12-19" />
      <LeaveDate
        label="Sunday first"
        defaultValue="2024-12-19"
        weekStartsOn={0}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Sunday first/ }))
    const headers = within(grid()).getAllByRole("columnheader")
    await expect(headers[0]).toHaveAccessibleName("Sunday")
  },
}

export const DiscardVersusSave: Story = {
  render: () => <LeaveDate defaultValue="2024-12-02" />,
  play: async ({ canvas }) => {
    let dialog = await openPicker(canvas)
    await userEvent.click(day(/19 December 2024/))
    await userEvent.click(within(dialog).getByRole("button", { name: "Close" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(canvas.getByText("Saved value: 2024-12-02")).toBeVisible()

    dialog = await openPicker(canvas)
    await userEvent.click(day(/19 December 2024/))
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(canvas.getByText("Saved value: 2024-12-19")).toBeVisible()
  },
}

export const Mobile: Story = {
  globals: mobileViewport,
  render: () => <LeaveDate defaultValue="2024-12-19" />,
  play: async ({ canvas }) => {
    const dialog = await openPicker(canvas)
    await waitFor(() =>
      expect(dialog.getBoundingClientRect().bottom).toBeCloseTo(
        window.innerHeight,
        0
      )
    )
    const cells = within(grid()).getAllByRole("gridcell")
    for (const cell of cells.slice(0, 7)) {
      const { width, height } = cell.getBoundingClientRect()
      await expect(width).toBeGreaterThanOrEqual(40)
      await expect(height).toBeGreaterThanOrEqual(44)
    }
  },
}

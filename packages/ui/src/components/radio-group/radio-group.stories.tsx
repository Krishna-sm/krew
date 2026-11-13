import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent } from "storybook/test"

import { Typography } from "../typography"
import { RadioGroup } from "./radio-group"

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    orientation: {
      control: "select",
      options: ["vertical", "horizontal"],
      description: "Layout orientation for radio items",
    },
    disabled: {
      control: "boolean",
      description: "Disables interaction and applies 50% opacity to all items",
    },
  },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <Typography as="h1" variant="display-28" color="text">
          RadioGroup Primitive Documentation
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The RadioGroup primitive for Web (<code>@krew/ui</code>) adheres to{" "}
          <code>docs/design.md §6 Component 11: Form Inputs & Selectors</code>.
          Built atop Base UI primitives with an accessible compound architecture
          consisting of <code>RadioGroup</code>, <code>RadioGroup.Item</code>,{" "}
          <code>RadioGroup.Indicator</code>, and <code>RadioGroup.Label</code>.
        </Typography>
      </div>

      {/* Core Principles */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Core Principles
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              1. Composable Structure
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Separate radio group container from individual items, circular
              indicators, and typography labels.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              2. Strict Token System
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Checked indicator resolves to <code>bg-brand-strong</code> with an
              8px inner bullet in <code>bg-surface</code> (dark:{" "}
              <code>bg-bg</code>).
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              3. Arrow Navigation
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Roving tabIndex: arrow keys (
              <kbd className="rounded border border-border px-1">↑</kbd> /{" "}
              <kbd className="rounded border border-border px-1">↓</kbd> /{" "}
              <kbd className="rounded border border-border px-1">←</kbd> /{" "}
              <kbd className="rounded border border-border px-1">→</kbd>)
              navigate smoothly between options.
            </Typography>
          </div>
        </div>
      </section>

      {/* States Matrix */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Selection & Layout Matrix
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Vertical Layout
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Default stacked orientation with 12px gap.
            </Typography>
            <div className="pt-2">
              <RadioGroup defaultValue="1">
                <RadioGroup.Item value="1">
                  <RadioGroup.Indicator />
                  <RadioGroup.Label>Primary Shift</RadioGroup.Label>
                </RadioGroup.Item>
                <RadioGroup.Item value="2">
                  <RadioGroup.Indicator />
                  <RadioGroup.Label>Secondary Shift</RadioGroup.Label>
                </RadioGroup.Item>
              </RadioGroup>
            </div>
          </div>

          <div className="space-y-3 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Horizontal Layout
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Inline orientation with 20px gap.
            </Typography>
            <div className="pt-2">
              <RadioGroup defaultValue="am" orientation="horizontal">
                <RadioGroup.Item value="am">
                  <RadioGroup.Indicator />
                  <RadioGroup.Label>Morning</RadioGroup.Label>
                </RadioGroup.Item>
                <RadioGroup.Item value="pm">
                  <RadioGroup.Indicator />
                  <RadioGroup.Label>Evening</RadioGroup.Label>
                </RadioGroup.Item>
              </RadioGroup>
            </div>
          </div>

          <div className="space-y-3 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Disabled States
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Disabled item with 50% opacity and disabled cursor.
            </Typography>
            <div className="pt-2">
              <RadioGroup defaultValue="active">
                <RadioGroup.Item value="active">
                  <RadioGroup.Indicator />
                  <RadioGroup.Label>Active Option</RadioGroup.Label>
                </RadioGroup.Item>
                <RadioGroup.Item value="locked" disabled>
                  <RadioGroup.Indicator />
                  <RadioGroup.Label>Locked Option (Disabled)</RadioGroup.Label>
                </RadioGroup.Item>
              </RadioGroup>
            </div>
          </div>
        </div>
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: "Primary Shift" })
    ).toBeChecked()
    await expect(canvas.getByRole("radio", { name: "Morning" })).toBeChecked()
    await expect(
      canvas.getByRole("radio", { name: "Locked Option (Disabled)" })
    ).toHaveAttribute("aria-disabled", "true")

    await userEvent.click(canvas.getByRole("radio", { name: "Evening" }))
    await expect(canvas.getByRole("radio", { name: "Evening" })).toBeChecked()
    await expect(
      canvas.getByRole("radio", { name: "Morning" })
    ).not.toBeChecked()
  },
}

export const Default: Story = {
  render: () => (
    <RadioGroup defaultValue="full-day">
      <RadioGroup.Item value="full-day">
        <RadioGroup.Indicator />
        <RadioGroup.Label>Full Day</RadioGroup.Label>
      </RadioGroup.Item>
      <RadioGroup.Item value="first-half">
        <RadioGroup.Indicator />
        <RadioGroup.Label>First Half</RadioGroup.Label>
      </RadioGroup.Item>
      <RadioGroup.Item value="second-half">
        <RadioGroup.Indicator />
        <RadioGroup.Label>Second Half</RadioGroup.Label>
      </RadioGroup.Item>
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const fullDay = canvas.getByRole("radio", { name: "Full Day" })
    const firstHalf = canvas.getByRole("radio", { name: "First Half" })
    const secondHalf = canvas.getByRole("radio", { name: "Second Half" })
    await expect(fullDay).toBeChecked()

    await userEvent.click(firstHalf)
    await expect(firstHalf).toBeChecked()
    await expect(fullDay).not.toBeChecked()

    await userEvent.keyboard("{ArrowDown}")
    await expect(secondHalf).toBeChecked()
    await expect(secondHalf).toHaveFocus()
  },
}

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-8 p-4">
      <div>
        <Typography
          variant="body-14-medium"
          color="text-muted"
          className="mb-2"
        >
          Vertical Orientation
        </Typography>
        <RadioGroup defaultValue="1">
          <RadioGroup.Item value="1">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Standard Option 1</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="2">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Standard Option 2</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="3" disabled>
            <RadioGroup.Indicator />
            <RadioGroup.Label>Disabled Item 3</RadioGroup.Label>
          </RadioGroup.Item>
        </RadioGroup>
      </div>

      <div>
        <Typography
          variant="body-14-medium"
          color="text-muted"
          className="mb-2"
        >
          Horizontal Orientation
        </Typography>
        <RadioGroup defaultValue="a" orientation="horizontal">
          <RadioGroup.Item value="a">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Option A</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="b">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Option B</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="c">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Option C</RadioGroup.Label>
          </RadioGroup.Item>
        </RadioGroup>
      </div>

      <div>
        <Typography
          variant="body-14-medium"
          color="text-muted"
          className="mb-2"
        >
          Entire Group Disabled
        </Typography>
        <RadioGroup defaultValue="x" disabled>
          <RadioGroup.Item value="x">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Disabled Option X</RadioGroup.Label>
          </RadioGroup.Item>
          <RadioGroup.Item value="y">
            <RadioGroup.Indicator />
            <RadioGroup.Label>Disabled Option Y</RadioGroup.Label>
          </RadioGroup.Item>
        </RadioGroup>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const disabledItem = canvas.getByRole("radio", { name: "Disabled Item 3" })
    await userEvent.click(disabledItem)
    await expect(disabledItem).not.toBeChecked()
    await expect(
      canvas.getByRole("radio", { name: "Standard Option 1" })
    ).toBeChecked()

    const optionY = canvas.getByRole("radio", { name: "Disabled Option Y" })
    await userEvent.click(optionY)
    await expect(optionY).not.toBeChecked()
    await expect(
      canvas.getByRole("radio", { name: "Disabled Option X" })
    ).toBeChecked()

    await userEvent.click(canvas.getByRole("radio", { name: "Option C" }))
    await expect(canvas.getByRole("radio", { name: "Option C" })).toBeChecked()
  },
}

export const LeaveDurationPicker: Story = {
  render: function LeavePicker() {
    const [duration, setDuration] = React.useState("full-day")

    return (
      <div className="w-96 space-y-4 rounded-card border border-border bg-surface p-5">
        <div>
          <Typography variant="heading-20" color="text">
            Select Leave Duration
          </Typography>
          <Typography variant="caption-12" color="text-muted" className="mt-1">
            Choose whether to deduct a full working day or half-day balance.
          </Typography>
        </div>

        <RadioGroup value={duration} onValueChange={setDuration}>
          <div className="flex flex-col gap-3">
            <RadioGroup.Item
              value="full-day"
              className="rounded-button border border-border p-3 transition-colors hover:border-brand/40"
            >
              <RadioGroup.Indicator />
              <div className="flex flex-col">
                <RadioGroup.Label className="font-medium">
                  Full Day
                </RadioGroup.Label>
                <Typography variant="caption-12" color="text-muted">
                  8 hours deducted (09:00 AM – 06:00 PM)
                </Typography>
              </div>
            </RadioGroup.Item>

            <RadioGroup.Item
              value="first-half"
              className="rounded-button border border-border p-3 transition-colors hover:border-brand/40"
            >
              <RadioGroup.Indicator />
              <div className="flex flex-col">
                <RadioGroup.Label className="font-medium">
                  First Half
                </RadioGroup.Label>
                <Typography variant="caption-12" color="text-muted">
                  4 hours deducted (09:00 AM – 01:00 PM)
                </Typography>
              </div>
            </RadioGroup.Item>

            <RadioGroup.Item
              value="second-half"
              className="rounded-button border border-border p-3 transition-colors hover:border-brand/40"
            >
              <RadioGroup.Indicator />
              <div className="flex flex-col">
                <RadioGroup.Label className="font-medium">
                  Second Half
                </RadioGroup.Label>
                <Typography variant="caption-12" color="text-muted">
                  4 hours deducted (02:00 PM – 06:00 PM)
                </Typography>
              </div>
            </RadioGroup.Item>
          </div>
        </RadioGroup>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Full Day" })).toBeChecked()

    await userEvent.click(
      canvas.getByText("4 hours deducted (02:00 PM – 06:00 PM)")
    )
    await expect(
      canvas.getByRole("radio", { name: "Second Half" })
    ).toBeChecked()
    await expect(
      canvas.getByRole("radio", { name: "Full Day" })
    ).not.toBeChecked()
  },
}

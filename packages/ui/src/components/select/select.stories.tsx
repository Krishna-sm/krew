import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Badge } from "../badge"
import { Button } from "../button"
import { Card } from "../card"
import { Field } from "../field"
import { Typography } from "../typography"
import { Select, SelectOption } from "./select"

const meta = {
  title: "Components/Select",
  component: Select,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

async function openListbox(trigger: HTMLElement) {
  await userEvent.click(trigger)
  const listbox = await screen.findByRole("listbox")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  return listbox
}

const expectListboxClosed = () =>
  waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())

// Without renderValue the trigger shows the raw value, so check the selection
// on the option itself.
async function expectSelected(trigger: HTMLElement, option: string | RegExp) {
  const listbox = await openListbox(trigger)
  await expect(
    within(listbox).getByRole("option", { name: option })
  ).toHaveAttribute("aria-selected", "true")
  await userEvent.keyboard("{Escape}")
  await expectListboxClosed()
}

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <div className="flex items-center gap-3">
          <Typography as="h1" variant="display-28" color="text">
            Select
          </Typography>
          <Badge variant="info">Web Component</Badge>
          <Badge variant="neutral">Form Control</Badge>
        </div>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          An accessible dropdown selector component for single-item selection.
          Provides a clean 2-piece API (<code>Select</code> and{" "}
          <code>SelectOption</code>) with floating collision-aware popups, full
          keyboard navigation, and automated <code>&lt;Field&gt;</code>{" "}
          integration.
        </Typography>
      </div>

      {/* Component Anatomy */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Component Anatomy
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              1. Select (Trigger &amp; Popup Root)
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="leading-relaxed"
            >
              The root container and interactive trigger button. Renders
              standard 48px height (<code>h-12</code>), current value label or
              placeholder, and a rotating chevron indicator. Manages popover
              positioning, portaling to the document body, and collision
              detection.
            </Typography>
          </div>

          <div className="space-y-2 rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              2. SelectOption (List Item)
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="leading-relaxed"
            >
              The individual selectable item rendered inside the portaled popup.
              Accepts <code>value</code>, <code>label</code>, and optional{" "}
              <code>disabled</code> state. Displays active selection checkmark
              and token-based hover/focus highlights.
            </Typography>
          </div>
        </div>
      </section>

      {/* Usage Guidelines */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Usage Guidelines
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Form Field Integration
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              Automatically inherits <code>controlId</code>,{" "}
              <code>invalid</code>, <code>disabled</code>, and{" "}
              <code>aria-describedby</code> when placed inside a{" "}
              <code>&lt;Field&gt;</code> wrapper.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Keyboard Navigation &amp; ARIA
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              Renders standard <code>combobox</code> and <code>listbox</code>{" "}
              roles. Supports ArrowUp/ArrowDown, Enter/Space to select, Escape
              to close, Home/End, and alphanumeric typeahead search.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Design Token Compliance
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              Uses <code>h-12</code> (48px touch target),{" "}
              <code>bg-surface</code>, <code>border-border</code>, and{" "}
              <code>rounded-button</code>. Active items highlight with{" "}
              <code>bg-brand-soft</code> and <code>text-brand-text</code>.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Standalone Usage
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              When used without an enclosing <code>&lt;Field&gt;</code>, provide
              an explicit <code>aria-label</code> for screen reader
              accessibility.
            </Typography>
          </div>
        </div>
      </section>

      {/* Code Example */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Usage Pattern
          </Typography>
        </div>
        <Card className="p-4">
          <pre className="overflow-x-auto rounded-button bg-bg p-3 font-mono text-caption-12 text-text">
            {`import { Select, SelectOption } from "@krew/ui/components/select"
import { Typography } from "@krew/ui/components/typography"

<Select
  value={department}
  onValueChange={setDepartment}
  placeholder="Select department"
>
  <SelectOption value="engineering" label="Engineering">
    <Typography as="span" variant="body-14">Engineering</Typography>
  </SelectOption>
  <SelectOption value="product" label="Product">
    <Typography as="span" variant="body-14">Product Design</Typography>
  </SelectOption>
</Select>`}
          </pre>
        </Card>
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Select" })
    ).toBeVisible()
    await expect(
      canvas.getByRole("heading", { name: "Component Anatomy" })
    ).toBeVisible()
    await expect(
      canvas.getByText(/from "@krew\/ui\/components\/select"/)
    ).toBeInTheDocument()
  },
}

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <Select
        defaultValue="eng"
        placeholder="Choose department"
        aria-label="Department"
      >
        <SelectOption value="eng" label="Engineering">
          <Typography as="span" variant="body-14">
            Engineering
          </Typography>
        </SelectOption>
        <SelectOption value="design" label="Product Design">
          <Typography as="span" variant="body-14">
            Product Design
          </Typography>
        </SelectOption>
        <SelectOption value="marketing" label="Marketing">
          <Typography as="span" variant="body-14">
            Marketing & Growth
          </Typography>
        </SelectOption>
        <SelectOption value="people" label="People & Culture">
          <Typography as="span" variant="body-14">
            People & Culture
          </Typography>
        </SelectOption>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Department" })

    const listbox = await openListbox(trigger)
    await expect(within(listbox).getAllByRole("option")).toHaveLength(4)
    await expect(
      within(listbox).getByRole("option", { name: "Engineering" })
    ).toHaveAttribute("aria-selected", "true")

    await userEvent.click(
      within(listbox).getByRole("option", { name: "Product Design" })
    )
    await expectListboxClosed()
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expectSelected(trigger, "Product Design")
  },
}

export const WithPlaceholder: Story = {
  render: () => (
    <div className="w-80">
      <Select placeholder="Select a team role..." aria-label="Team role">
        <SelectOption value="fe" label="Frontend Engineer">
          <Typography as="span" variant="body-14">
            Frontend Engineer
          </Typography>
        </SelectOption>
        <SelectOption value="be" label="Backend Engineer">
          <Typography as="span" variant="body-14">
            Backend Engineer
          </Typography>
        </SelectOption>
        <SelectOption value="qa" label="Quality Analyst">
          <Typography as="span" variant="body-14">
            Quality Analyst
          </Typography>
        </SelectOption>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Team role" })
    await expect(trigger).toHaveTextContent("Select a team role...")

    trigger.focus()
    await userEvent.keyboard("{ArrowDown}")
    const listbox = await screen.findByRole("listbox")
    await userEvent.click(
      within(listbox).getByRole("option", { name: "Quality Analyst" })
    )
    await expectListboxClosed()
    await expect(trigger).not.toHaveTextContent("Select a team role...")
    await expectSelected(trigger, "Quality Analyst")
  },
}

export const Controlled: Story = {
  render: () => {
    const [val, setVal] = React.useState("fe")
    return (
      <div className="w-80 space-y-4">
        <Select
          value={val}
          onValueChange={setVal}
          aria-label="Engineering role"
        >
          <SelectOption value="fe" label="Frontend Engineer">
            <Typography as="span" variant="body-14">
              Frontend Engineer
            </Typography>
          </SelectOption>
          <SelectOption value="be" label="Backend Engineer">
            <Typography as="span" variant="body-14">
              Backend Engineer
            </Typography>
          </SelectOption>
          <SelectOption value="fullstack" label="Fullstack Engineer">
            <Typography as="span" variant="body-14">
              Fullstack Engineer
            </Typography>
          </SelectOption>
        </Select>

        <div className="flex items-center justify-between rounded-card border border-border bg-surface p-3">
          <Typography variant="caption-12" color="text-muted">
            Selected: <strong className="text-text">{val}</strong>
          </Typography>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setVal("fe")}>
              FE
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setVal("fullstack")}
            >
              Fullstack
            </Button>
          </div>
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Engineering role" })
    const selected = () => canvas.getByText(/./, { selector: "strong" })
    await expect(selected()).toHaveTextContent("fe")

    await userEvent.click(canvas.getByRole("button", { name: "Fullstack" }))
    await expect(selected()).toHaveTextContent("fullstack")
    await expectSelected(trigger, "Fullstack Engineer")

    const listbox = await openListbox(trigger)
    await userEvent.click(
      within(listbox).getByRole("option", { name: "Backend Engineer" })
    )
    await expectListboxClosed()
    await expect(selected()).toHaveTextContent("be")
  },
}

export const InField: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <Field id="role-field">
        <Field.Label>Employee Department</Field.Label>
        <Select defaultValue="eng" placeholder="Select department">
          <SelectOption value="eng" label="Engineering">
            <Typography as="span" variant="body-14">
              Engineering
            </Typography>
          </SelectOption>
          <SelectOption value="operations" label="Operations">
            <Typography as="span" variant="body-14">
              Operations & Logistics
            </Typography>
          </SelectOption>
          <SelectOption value="finance" label="Finance">
            <Typography as="span" variant="body-14">
              Finance & Accounting
            </Typography>
          </SelectOption>
        </Select>
        <Field.Description>
          Assigns default access permissions and report hierarchy.
        </Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", {
      name: /Employee Department/,
    })
    await expect(trigger).toHaveAccessibleDescription(
      "Assigns default access permissions and report hierarchy."
    )
    await expect(trigger).toHaveAttribute("aria-required", "true")

    const listbox = await openListbox(trigger)
    await userEvent.click(
      within(listbox).getByRole("option", { name: "Finance & Accounting" })
    )
    await expectListboxClosed()
    await expectSelected(trigger, "Finance & Accounting")
  },
}

export const Invalid: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <Field invalid id="invalid-dept-field">
        <Field.Label>Department</Field.Label>
        <Select placeholder="Please select..." />
        <Field.Error>You must select a department to continue.</Field.Error>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: /Department/ })
    await expect(trigger).toHaveAttribute("aria-invalid", "true")
    await expect(trigger).toHaveAccessibleDescription(
      "You must select a department to continue."
    )
    await expect(trigger).toHaveTextContent("Please select...")
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <Select defaultValue="eng" disabled aria-label="Locked department">
        <SelectOption value="eng" label="Engineering">
          <Typography as="span" variant="body-14">
            Engineering (Locked)
          </Typography>
        </SelectOption>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Locked department" })
    await expect(trigger).toHaveAttribute("data-disabled")
    await userEvent.click(trigger)
    await expect(screen.queryByRole("listbox")).toBeNull()
    await expect(trigger).not.toHaveAttribute("aria-expanded", "true")
  },
}

export const DisabledOption: Story = {
  render: () => (
    <div className="w-80">
      <Select defaultValue="available" aria-label="Subscription plan">
        <SelectOption value="available" label="Starter Plan">
          <Typography as="span" variant="body-14">
            Starter Plan (Active)
          </Typography>
        </SelectOption>
        <SelectOption value="enterprise" label="Enterprise Plan" disabled>
          <Typography as="span" variant="body-14">
            Enterprise Plan (Contact Sales)
          </Typography>
        </SelectOption>
        <SelectOption value="pro" label="Pro Plan">
          <Typography as="span" variant="body-14">
            Pro Plan ($49/mo)
          </Typography>
        </SelectOption>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Subscription plan" })
    const listbox = await openListbox(trigger)

    const enterprise = within(listbox).getByRole("option", {
      name: /Enterprise Plan/,
    })
    await expect(enterprise).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(enterprise)
    await expect(enterprise).not.toHaveAttribute("aria-selected", "true")
    await expect(
      within(listbox).getByRole("option", { name: /Starter Plan/ })
    ).toHaveAttribute("aria-selected", "true")

    await userEvent.click(
      within(listbox).getByRole("option", { name: /Pro Plan/ })
    )
    await expectListboxClosed()
    await expectSelected(trigger, /Pro Plan/)
  },
}

export const CustomRenderValue: Story = {
  render: () => (
    <div className="w-80">
      <Select
        defaultValue="active"
        aria-label="Account status"
        renderValue={(val) => (
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                val === "active"
                  ? "bg-status-success"
                  : val === "pending"
                    ? "bg-status-warning"
                    : "bg-text-muted"
              }`}
              aria-hidden="true"
            />
            <Typography as="span" variant="body-14">
              {val === "active"
                ? "Active Account"
                : val === "pending"
                  ? "Pending Verification"
                  : "Inactive"}
            </Typography>
          </div>
        )}
      >
        <SelectOption value="active" label="Active Account">
          <div className="flex items-center gap-2">
            <span
              className="bg-status-success h-2.5 w-2.5 rounded-full"
              aria-hidden="true"
            />
            <Typography as="span" variant="body-14">
              Active Account
            </Typography>
          </div>
        </SelectOption>
        <SelectOption value="pending" label="Pending Verification">
          <div className="flex items-center gap-2">
            <span
              className="bg-status-warning h-2.5 w-2.5 rounded-full"
              aria-hidden="true"
            />
            <Typography as="span" variant="body-14">
              Pending Verification
            </Typography>
          </div>
        </SelectOption>
        <SelectOption value="inactive" label="Inactive">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full bg-text-muted"
              aria-hidden="true"
            />
            <Typography as="span" variant="body-14">
              Inactive
            </Typography>
          </div>
        </SelectOption>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Account status" })
    await expect(trigger).toHaveTextContent("Active Account")

    const listbox = await openListbox(trigger)
    await userEvent.click(
      within(listbox).getByRole("option", { name: "Pending Verification" })
    )
    await expectListboxClosed()
    await expect(trigger).toHaveTextContent("Pending Verification")
  },
}

export const LongList: Story = {
  render: () => (
    <div className="w-80">
      <Select
        defaultValue="tz-05"
        placeholder="Select timezone"
        aria-label="Timezone"
      >
        {Array.from({ length: 15 }, (_, i) => {
          const id = `tz-${String(i).padStart(2, "0")}`
          const offset = i - 7
          const label = `UTC${offset >= 0 ? "+" : ""}${offset}:00 Region ${i + 1}`
          return (
            <SelectOption key={id} value={id} label={label}>
              <Typography as="span" variant="body-14">
                {label}
              </Typography>
            </SelectOption>
          )
        })}
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Timezone" })

    const listbox = await openListbox(trigger)
    await expect(within(listbox).getAllByRole("option")).toHaveLength(15)
    await expect(
      within(listbox).getByRole("option", { name: "UTC-2:00 Region 6" })
    ).toHaveAttribute("aria-selected", "true")

    await userEvent.click(
      within(listbox).getByRole("option", { name: "UTC+7:00 Region 15" })
    )
    await expectListboxClosed()
    await expectSelected(trigger, "UTC+7:00 Region 15")
  },
}

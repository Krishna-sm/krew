import { Checkbox } from "@krew/ui/components/checkbox"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    checked: {
      control: "boolean",
      description: "Whether the checkbox is currently checked",
    },
    indeterminate: {
      control: "boolean",
      description: "Whether the checkbox is in mixed / indeterminate state",
    },
    disabled: {
      control: "boolean",
      description: "Disables interaction and applies 50% opacity",
    },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <Typography as="h1" variant="display-28" color="text">
          Checkbox Primitive Documentation
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The Checkbox primitive for Web (<code>@krew/ui</code>) adheres to{" "}
          <code>docs/design.md §6 Component 11: Form Inputs & Selectors</code>.
          Built atop Base UI primitives with a clean composition architecture
          separating container logic (<code>Checkbox</code>), visual indicator (
          <code>Checkbox.Indicator</code>), and accessible typography label (
          <code>Checkbox.Label</code>).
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
              1. Composition Pattern
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Zero monolithic props. Compose flexibly using{" "}
              <code>&lt;Checkbox&gt;</code>,{" "}
              <code>&lt;Checkbox.Indicator /&gt;</code>, and{" "}
              <code>&lt;Checkbox.Label&gt;</code>.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              2. Strict Token Colors
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Checked resolves to <code>bg-brand-strong</code>; unchecked
              resolves to <code>bg-surface</code> + <code>border-border</code>.
              Zero hardcoded colors.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              3. Accessible Semantics
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Full ARIA checkbox semantics, automatic keyboard toggle via{" "}
              <kbd className="rounded border border-border px-1">Space</kbd>,
              and <code>aria-checked="mixed"</code> for indeterminate.
            </Typography>
          </div>
        </div>
      </section>

      {/* States Matrix */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            States Matrix
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Unchecked
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Border <code>border-border</code>, background{" "}
              <code>bg-surface</code>, 4px radius.
            </Typography>
            <div className="pt-2">
              <Checkbox checked={false}>
                <Checkbox.Indicator />
                <Checkbox.Label>Remember shift settings</Checkbox.Label>
              </Checkbox>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Checked
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Background <code>bg-brand-strong</code> with white check icon.
            </Typography>
            <div className="pt-2">
              <Checkbox checked={true}>
                <Checkbox.Indicator />
                <Checkbox.Label>Auto check-in enabled</Checkbox.Label>
              </Checkbox>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Indeterminate
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Mixed state displaying horizontal dash (<code>Minus</code> icon).
            </Typography>
            <div className="pt-2">
              <Checkbox indeterminate>
                <Checkbox.Indicator />
                <Checkbox.Label>Select all team members</Checkbox.Label>
              </Checkbox>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Disabled Unchecked
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              50% opacity, background <code>bg-border</code>, cursor not
              allowed.
            </Typography>
            <div className="pt-2">
              <Checkbox disabled checked={false}>
                <Checkbox.Indicator />
                <Checkbox.Label>Overtime preference (locked)</Checkbox.Label>
              </Checkbox>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Disabled Checked
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              50% opacity with locked checked selection.
            </Typography>
            <div className="pt-2">
              <Checkbox disabled checked={true}>
                <Checkbox.Indicator />
                <Checkbox.Label>Mandatory company safety policy</Checkbox.Label>
              </Checkbox>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Disabled Indeterminate
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              50% opacity with locked mixed selection.
            </Typography>
            <div className="pt-2">
              <Checkbox disabled indeterminate>
                <Checkbox.Indicator />
                <Checkbox.Label>
                  Department approvals (read-only)
                </Checkbox.Label>
              </Checkbox>
            </div>
          </div>
        </div>
      </section>
    </div>
  ),
}

export const Default: Story = {
  render: () => {
    return (
      <Checkbox defaultChecked>
        <Checkbox.Indicator />
        <Checkbox.Label>Remember my shift settings</Checkbox.Label>
      </Checkbox>
    )
  },
}

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-4 p-4">
      <Checkbox checked={false}>
        <Checkbox.Indicator />
        <Checkbox.Label>Unchecked Option</Checkbox.Label>
      </Checkbox>
      <Checkbox checked={true}>
        <Checkbox.Indicator />
        <Checkbox.Label>Checked Option</Checkbox.Label>
      </Checkbox>
      <Checkbox indeterminate>
        <Checkbox.Indicator />
        <Checkbox.Label>Indeterminate Option</Checkbox.Label>
      </Checkbox>
      <Checkbox disabled checked={false}>
        <Checkbox.Indicator />
        <Checkbox.Label>Disabled Unchecked</Checkbox.Label>
      </Checkbox>
      <Checkbox disabled checked={true}>
        <Checkbox.Indicator />
        <Checkbox.Label>Disabled Checked</Checkbox.Label>
      </Checkbox>
      <Checkbox disabled indeterminate>
        <Checkbox.Indicator />
        <Checkbox.Label>Disabled Indeterminate</Checkbox.Label>
      </Checkbox>
    </div>
  ),
}

export const SelectAllWorkflow: Story = {
  render: function SelectAllComponent() {
    const [items, setItems] = React.useState([
      { id: "1", name: "Aarav Sharma", checked: true },
      { id: "2", name: "Priya Patel", checked: false },
      { id: "3", name: "Rohan Verma", checked: true },
    ])

    const allChecked = items.every((i) => i.checked)
    const someChecked = items.some((i) => i.checked) && !allChecked

    const toggleAll = (checked: boolean) => {
      setItems((prev) => prev.map((item) => ({ ...item, checked })))
    }

    const toggleItem = (id: string, checked: boolean) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, checked } : item))
      )
    }

    return (
      <div className="w-80 rounded-card border border-border bg-surface p-5 space-y-4">
        <div className="border-b border-border pb-3">
          <Checkbox
            checked={allChecked}
            indeterminate={someChecked}
            onCheckedChange={toggleAll}
          >
            <Checkbox.Indicator />
            <Checkbox.Label>
              <span className="font-semibold">Select all team members</span>
            </Checkbox.Label>
          </Checkbox>
        </div>
        <div className="flex flex-col gap-3 pl-4">
          {items.map((item) => (
            <Checkbox
              key={item.id}
              checked={item.checked}
              onCheckedChange={(c) => toggleItem(item.id, c)}
            >
              <Checkbox.Indicator />
              <Checkbox.Label>{item.name}</Checkbox.Label>
            </Checkbox>
          ))}
        </div>
      </div>
    )
  },
}

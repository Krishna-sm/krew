import { Badge, Card, Field, Select, SelectOption, Typography } from "@krew/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

const meta = {
  title: "Components/Select",
  component: Select,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <div className="flex items-center gap-3">
          <Typography as="h1" variant="display-28" color="text">
            Select
          </Typography>
          <Badge variant="neutral">Web Primitive</Badge>
          <Badge variant="success">@base-ui/react wrapper</Badge>
        </div>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          An accessible dropdown selector component for web applications
          wrapping <code>@base-ui/react/select</code>. Provides a clean 2-piece
          API (<code>Select</code> and <code>SelectOption</code>) that
          completely encapsulates Base UI positioning, portal, popups, and
          keyboard navigation boilerplate.
        </Typography>
      </div>

      {/* Key Architectural Decisions */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Key Architectural Decisions
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D1: Simplified 2-Piece API
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Consumers compose <code>&lt;Select&gt;</code> and{" "}
              <code>&lt;SelectOption&gt;</code> directly without dealing with
              Base UI parts (<code>Root</code>, <code>Trigger</code>,{" "}
              <code>Value</code>, <code>Icon</code>, <code>Portal</code>,{" "}
              <code>Positioner</code>, <code>Popup</code>, <code>List</code>,{" "}
              <code>Item</code>).
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D2: Field Context Integration
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Automatically inherits <code>controlId</code>,{" "}
              <code>invalid</code>, <code>disabled</code>, and{" "}
              <code>aria-describedby</code> from parent{" "}
              <code>&lt;Field&gt;</code> context for zero-friction form wiring.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D3: Token Compliance
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Trigger uses standard 48px (<code>h-12</code>),{" "}
              <code>border-border</code>, <code>bg-surface</code>, and{" "}
              <code>rounded-button</code>. Active options highlight with{" "}
              <code>bg-brand-soft</code> and <code>text-brand-text</code>.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D4: Standard Accessibility (WAI-ARIA)
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Renders standard <code>combobox</code> role on the trigger and{" "}
              <code>listbox</code> / <code>option</code> in the portaled
              dropdown. Full keyboard navigation with Arrow keys, Enter, and
              Escape.
            </Typography>
          </div>
        </div>
      </section>

      {/* Anatomy & API */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Component Anatomy & API
          </Typography>
        </div>
        <Card className="p-4">
          <Typography
            as="h3"
            variant="subhead-16"
            color="text"
            className="mb-2"
          >
            Usage Pattern
          </Typography>
          <pre className="overflow-x-auto rounded-button bg-bg p-3 font-mono text-caption-12 text-text">
            {`import { Select, SelectOption, Typography } from "@krew/ui"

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
}

export const Controlled: Story = {
  render: () => {
    const [val, setVal] = React.useState("fe")
    return (
      <div className="w-80 space-y-3">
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
        <Typography variant="caption-12" color="text-muted">
          Active selection: <strong>{val}</strong>
        </Typography>
      </div>
    )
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
        </Select>
        <Field.Description>
          Assigns default access permissions and report hierarchy.
        </Field.Description>
      </Field>
    </div>
  ),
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
}

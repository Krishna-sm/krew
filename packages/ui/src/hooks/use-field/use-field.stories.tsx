import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { Field } from "../../components/field"
import { Typography } from "../../components/typography"
import { useField } from "./use-field"

// A custom control: it reads ids and state from the surrounding Field and
// wires them onto its own element, the way Input, Select and DatePicker do.
function StatusToggle() {
  const field = useField()
  return (
    <div className="flex flex-col gap-2">
      <div
        role="switch"
        tabIndex={0}
        id={field?.controlId}
        aria-checked="false"
        aria-labelledby={field?.labelId}
        aria-describedby={field?.errorId ?? field?.descriptionId}
        aria-invalid={field?.invalid ? "true" : undefined}
        aria-disabled={field?.disabled ? "true" : undefined}
        className="h-6 w-11 rounded-full border border-border bg-surface"
      />
      <FieldState />
    </div>
  )
}

function FieldState() {
  const field = useField()
  return (
    <Typography
      as="pre"
      variant="caption-12"
      color="text-muted"
      data-testid="field-state"
      className="rounded-card bg-surface p-3 font-mono"
    >
      {field === null
        ? "null"
        : JSON.stringify(
            {
              controlId: field.controlId,
              labelId: field.labelId,
              descriptionId: field.descriptionId ?? null,
              errorId: field.errorId ?? null,
              invalid: field.invalid,
              disabled: field.disabled,
              readOnly: field.readOnly,
              required: field.required,
            },
            null,
            2
          )}
    </Typography>
  )
}

const meta = {
  title: "Hooks/useField",
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const readState = (canvasElement: HTMLElement) =>
  JSON.parse(
    canvasElement.querySelector("[data-testid=field-state]")?.textContent ??
      "null"
  )

export const InsideField: Story = {
  render: () => (
    <Field id="leave-alerts">
      <Field.Label>Leave alerts</Field.Label>
      <StatusToggle />
      <Field.Description>Notify me when a request needs me.</Field.Description>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(readState(canvasElement)).toEqual({
      controlId: "leave-alerts",
      labelId: "leave-alerts-label",
      descriptionId: "leave-alerts-desc",
      errorId: null,
      invalid: false,
      disabled: false,
      readOnly: false,
      required: true,
    })
    const toggle = canvas.getByRole("switch")
    await expect(toggle).toHaveAccessibleName("Leave alerts")
    await expect(toggle).toHaveAccessibleDescription(
      "Notify me when a request needs me."
    )
  },
}

export const InvalidField: Story = {
  render: () => (
    <Field id="leave-alerts" invalid>
      <Field.Label>Leave alerts</Field.Label>
      <StatusToggle />
      <Field.Description>Notify me when a request needs me.</Field.Description>
      <Field.Error>Pick how you want to be notified.</Field.Error>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    const state = readState(canvasElement)
    await expect(state.invalid).toBe(true)
    await expect(state.errorId).toBe("leave-alerts-error")
    await expect(state.descriptionId).toBeNull()
    const toggle = canvas.getByRole("switch")
    await expect(toggle).toHaveAttribute("aria-invalid", "true")
    await expect(toggle).toHaveAccessibleDescription(
      "Pick how you want to be notified."
    )
  },
}

export const DisabledOptionalField: Story = {
  render: () => (
    <Field id="leave-alerts" disabled readOnly required={false}>
      <Field.Label>Leave alerts</Field.Label>
      <StatusToggle />
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    const state = readState(canvasElement)
    await expect(state).toMatchObject({
      disabled: true,
      readOnly: true,
      required: false,
    })
    await expect(canvas.getByRole("switch")).toHaveAttribute(
      "aria-disabled",
      "true"
    )
  },
}

export const OutsideField: Story = {
  render: () => <FieldState />,
  play: async ({ canvasElement }) => {
    await expect(readState(canvasElement)).toBeNull()
  },
}

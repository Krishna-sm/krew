import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent } from "storybook/test"

import { Button } from "../button"
import { Input } from "../input"
import { Field } from "./field"

const meta = {
  title: "Components/Field",
  component: Field,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    invalid: {
      control: "boolean",
      description: "Shows Field.Error in place of Field.Description",
    },
    disabled: {
      control: "boolean",
      description: "Disables the control and dims the label",
    },
    readOnly: {
      control: "boolean",
      description: "Lets the value be selected and copied but not edited",
    },
    required: {
      control: "boolean",
      description: "Required by default; false adds “(optional)” to the label",
    },
  },
  args: {
    invalid: false,
    disabled: false,
    readOnly: false,
    required: true,
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Field {...args}>
      <Field.Label>Work email</Field.Label>
      <Input type="email" placeholder="you@company.com" />
    </Field>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Work email" })
    await expect(input).toBeRequired()
    await expect(input).toHaveAttribute("aria-required", "true")
    await expect(input).not.toHaveAttribute("aria-invalid")

    // Clicking the label focuses the control it is bound to.
    await userEvent.click(canvas.getByText("Work email"))
    await expect(input).toHaveFocus()
  },
}

export const WithDescription: Story = {
  render: (args) => (
    <Field {...args}>
      <Field.Label>Employee ID</Field.Label>
      <Input placeholder="KR-0042" />
      <Field.Description>Printed on the back of your badge.</Field.Description>
    </Field>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Employee ID" })
    await expect(input).toHaveAccessibleDescription(
      "Printed on the back of your badge."
    )
  },
}

export const Invalid: Story = {
  args: { invalid: true },
  render: (args) => (
    <Field {...args}>
      <Field.Label>Password</Field.Label>
      <Input type="password" defaultValue="short" />
      <Field.Description>Use at least 8 characters.</Field.Description>
      <Field.Error>Password is too short.</Field.Error>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    const input = canvasElement.querySelector("input")
    await expect(input).toHaveAttribute("aria-invalid", "true")
    await expect(input).toHaveAccessibleName("Password")
    await expect(input).toHaveAccessibleDescription("Password is too short.")
    // The error replaces the description rather than stacking under it.
    await expect(
      canvas.queryByText("Use at least 8 characters.")
    ).not.toBeInTheDocument()
  },
}

export const Optional: Story = {
  args: { required: false },
  render: (args) => (
    <Field {...args}>
      <Field.Label>Nickname</Field.Label>
      <Input placeholder="What the team calls you" />
    </Field>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: /Nickname/ })
    await expect(canvas.getByText("(optional)")).toBeVisible()
    await expect(input).not.toBeRequired()
    await expect(input).not.toHaveAttribute("aria-required")
  },
}

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <Field {...args}>
      <Field.Label>Department</Field.Label>
      <Input defaultValue="Engineering" />
      <Field.Description>Only HR can change your department.</Field.Description>
    </Field>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Department" })
    await expect(input).toBeDisabled()
    await userEvent.type(input, "Sales")
    await expect(input).toHaveValue("Engineering")
  },
}

export const ReadOnly: Story = {
  args: { readOnly: true },
  render: (args) => (
    <Field {...args}>
      <Field.Label>Joining date</Field.Label>
      <Input defaultValue="12 March 2024" />
    </Field>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Joining date" })
    await expect(input).toHaveAttribute("readonly")
    await expect(input).toHaveAttribute("aria-readonly", "true")
    await expect(input).toBeEnabled()
    await userEvent.type(input, "!")
    await expect(input).toHaveValue("12 March 2024")
  },
}

function ValidateOnSubmitDemo() {
  const [value, setValue] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)
  const invalid = submitted && value.trim() === ""

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
      }}
    >
      <Field invalid={invalid}>
        <Field.Label>Reason for leave</Field.Label>
        <Input value={value} onChange={(e) => setValue(e.target.value)} />
        <Field.Description>Your manager sees this.</Field.Description>
        <Field.Error announce>Add a reason before you submit.</Field.Error>
      </Field>
      <Button type="submit">Submit</Button>
    </form>
  )
}

export const ValidateOnSubmit: Story = {
  render: () => <ValidateOnSubmitDemo />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Reason for leave" })
    await expect(input).toHaveAccessibleDescription("Your manager sees this.")

    await userEvent.click(canvas.getByRole("button", { name: "Submit" }))
    await expect(input).toHaveAttribute("aria-invalid", "true")
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Add a reason before you submit."
    )
    await expect(input).toHaveAccessibleDescription(
      "Add a reason before you submit."
    )

    await userEvent.type(input, "Family function")
    await expect(input).not.toHaveAttribute("aria-invalid")
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument()
    await expect(input).toHaveAccessibleDescription("Your manager sees this.")
  },
}

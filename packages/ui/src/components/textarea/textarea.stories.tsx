import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { useForm } from "react-hook-form"
import { expect, userEvent, within } from "storybook/test"

import { Button } from "../button"
import { Field } from "../field"
import { Typography } from "../typography"
import { Textarea } from "./textarea"

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    placeholder: {
      control: "text",
      description: "Placeholder text for the textarea",
    },
    disabled: {
      control: "boolean",
      description: "Disables interaction and applies 50% opacity",
    },
    readOnly: {
      control: "boolean",
      description:
        "Read-only state allowing selection/copying without editability",
    },
    invalid: {
      control: "boolean",
      description: "Marks field as invalid with error border",
    },
    rows: {
      control: "number",
      description: "Initial visible text lines",
    },
    maxLength: {
      control: "number",
      description: "Maximum allowable characters",
    },
    showCount: {
      control: "boolean",
      description: "Displays character count",
    },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="max-w-md p-6">
      <Textarea placeholder="Enter your thoughts..." />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const textarea = canvas.getByRole("textbox")
    await userEvent.type(textarea, "Hello Krew design system")
    await expect(textarea).toHaveValue("Hello Krew design system")
  },
}

export const WithinField: Story = {
  render: () => (
    <div className="max-w-md p-6">
      <Field id="feedback-notes">
        <Field.Label>Performance Notes</Field.Label>
        <Textarea placeholder="Write specific milestones and review feedback..." />
        <Field.Description>
          Shared during the quarterly compensation review.
        </Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const textarea = canvas.getByRole("textbox", { name: "Performance Notes" })
    await expect(textarea).toBeRequired()
    await expect(textarea).toHaveAccessibleDescription(
      "Shared during the quarterly compensation review."
    )
    await userEvent.type(textarea, "Delivered Q3 roadmap ahead of schedule.")
    await expect(textarea).toHaveValue(
      "Delivered Q3 roadmap ahead of schedule."
    )
  },
}

export const WithMaxLengthAndCounter: Story = {
  render: () => (
    <div className="max-w-md p-6">
      <Field id="dept-remark">
        <Field.Label>Archive Reason</Field.Label>
        <Textarea
          placeholder="Explain why this department is being archived..."
          maxLength={50}
          showCount
          defaultValue="Consolidated team"
        />
        <Field.Description>
          Maximum 50 characters allowed for audit logs.
        </Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const textarea = canvas.getByRole("textbox", { name: "Archive Reason" })
    await expect(textarea).toHaveValue("Consolidated team")
    await expect(canvas.getByText("17/50")).toBeVisible()

    await userEvent.type(textarea, " into Engineering")
    await expect(textarea).toHaveValue("Consolidated team into Engineering")
    await expect(canvas.getByText("34/50")).toBeVisible()
  },
}

export const InvalidState: Story = {
  render: () => (
    <div className="max-w-md p-6">
      <Field id="invalid-demo" invalid>
        <Field.Label>Required Justification</Field.Label>
        <Textarea invalid placeholder="Justification cannot be empty" />
        <Field.Error>Justification is required to proceed.</Field.Error>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const textarea = canvas.getByRole("textbox", {
      name: "Required Justification",
    })
    await expect(textarea).toBeInvalid()
    await expect(
      canvas.getByText("Justification is required to proceed.")
    ).toBeVisible()
  },
}

export const DisabledAndReadOnly: Story = {
  render: () => (
    <div className="max-w-md space-y-6 p-6">
      <Field id="disabled-demo" disabled>
        <Field.Label>Disabled Field</Field.Label>
        <Textarea disabled defaultValue="This text cannot be edited." />
      </Field>
      <Field id="readonly-demo" readOnly>
        <Field.Label>Read Only Field</Field.Label>
        <Textarea
          readOnly
          defaultValue="This is a copyable system generated policy note."
        />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const disabled = canvas.getByRole("textbox", { name: "Disabled Field" })
    const readOnly = canvas.getByRole("textbox", { name: "Read Only Field" })

    await expect(disabled).toBeDisabled()
    await expect(readOnly).toHaveAttribute("readonly")
    await expect(readOnly).toHaveValue(
      "This is a copyable system generated policy note."
    )
  },
}

interface FormValues {
  remark: string
}

function RHFTextareaDemo() {
  const [submitted, setSubmitted] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { remark: "" },
  })

  const onSubmit = (data: FormValues) => {
    setSubmitted(data.remark)
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field id="rhf-remark" invalid={Boolean(errors.remark)}>
        <Field.Label>Transfer Remark</Field.Label>
        <Textarea
          placeholder="Provide context for member reassignments"
          maxLength={100}
          showCount
          {...register("remark", {
            required: "Remark is required before archiving",
            minLength: {
              value: 5,
              message: "Please write at least 5 characters",
            },
          })}
        />
        {errors.remark ? (
          <Field.Error>{errors.remark.message}</Field.Error>
        ) : (
          <Field.Description>
            Audit log will record this remark.
          </Field.Description>
        )}
      </Field>

      <Button type="submit">Submit Remark</Button>

      {submitted && (
        <Typography as="p" variant="caption-12" color="status-approved">
          Recorded: {submitted}
        </Typography>
      )}
    </form>
  )
}

export const ReactHookFormRecipe: Story = {
  render: () => (
    <div className="max-w-md p-6">
      <RHFTextareaDemo />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const submitBtn = canvas.getByRole("button", { name: "Submit Remark" })
    const textarea = canvas.getByRole("textbox", { name: "Transfer Remark" })

    // Submit empty to trigger required validation error
    await userEvent.click(submitBtn)
    await expect(
      await canvas.findByText("Remark is required before archiving")
    ).toBeVisible()

    // Type valid remark and submit
    await userEvent.type(textarea, "Reorganizing departments for Q4")
    await userEvent.click(submitBtn)
    await expect(
      await canvas.findByText("Recorded: Reorganizing departments for Q4")
    ).toBeVisible()
  },
}

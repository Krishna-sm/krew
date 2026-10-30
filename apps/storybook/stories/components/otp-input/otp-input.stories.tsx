import { Field } from "@krew/ui/components/field"
import { InputOTPGroup, InputOTPSlot } from "@krew/ui/components/otp-input"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect } from "storybook/test"

const meta = {
  title: "Components/InputOTP",
  component: InputOTPGroup,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    type: {
      control: "select",
      options: ["number", "text"],
      description: "Keyboard and input validation mode",
    },
    disabled: {
      control: "boolean",
      description: "Disables interaction and applies 50% opacity",
    },
    invalid: {
      control: "boolean",
      description: "Marks field as invalid with error border and shake",
    },
  },
} satisfies Meta<typeof InputOTPGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    const [code, setCode] = React.useState("")
    return (
      <div className="mx-auto max-w-sm p-6">
        <Field id="otp-default">
          <Field.Label>Verification Code</Field.Label>
          <Field.Description>
            Enter the 6-digit code sent to your mobile
          </Field.Description>
          <InputOTPGroup value={code} onValueChange={setCode} autoFocus>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </Field>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("textbox")[0]).toHaveFocus()
  },
}

export const AlphanumericText: Story = {
  render: () => {
    const [code, setCode] = React.useState("")
    return (
      <div className="mx-auto max-w-sm p-6">
        <Field id="otp-voucher">
          <Field.Label>Gift Voucher Code</Field.Label>
          <Field.Description>
            Enter 4 uppercase alphanumeric characters
          </Field.Description>
          <InputOTPGroup
            type="text"
            length={4}
            value={code}
            onValueChange={setCode}
          >
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </Field>
      </div>
    )
  },
}

export const PartiallyFilled: Story = {
  render: () => {
    const [code, setCode] = React.useState("123")
    return (
      <div className="mx-auto max-w-sm p-6">
        <Field id="otp-partially-filled">
          <Field.Label>Security Code</Field.Label>
          <InputOTPGroup value={code} onValueChange={setCode}>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </Field>
      </div>
    )
  },
}

export const Completed: Story = {
  render: () => {
    const [code, setCode] = React.useState("987654")
    return (
      <div className="mx-auto max-w-sm p-6">
        <Field id="otp-completed">
          <Field.Label>Security Code</Field.Label>
          <InputOTPGroup value={code} onValueChange={setCode}>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </Field>
      </div>
    )
  },
}

export const WithError: Story = {
  render: () => {
    const [code, setCode] = React.useState("123456")
    return (
      <div className="mx-auto max-w-sm p-6">
        <Field id="otp-with-error" invalid>
          <Field.Label>Security Code</Field.Label>
          <InputOTPGroup invalid value={code} onValueChange={setCode}>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
          <Field.Error>Invalid or expired verification code</Field.Error>
        </Field>
      </div>
    )
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="mx-auto max-w-sm p-6">
      <Field id="otp-disabled" disabled>
        <Field.Label>Security Code</Field.Label>
        <InputOTPGroup disabled value="123456">
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </Field>
    </div>
  ),
}

export const ComposedWithField: Story = {
  render: () => {
    const [code, setCode] = React.useState("")
    const [error, setError] = React.useState<string | null>(null)

    const handleValueChange = (val: string) => {
      setCode(val)
      if (val.length < 6) {
        setError(null)
      }
    }

    const handleComplete = (completedCode: string) => {
      setError(
        completedCode !== "123456"
          ? "Invalid verification code (hint: try 123456)"
          : null
      )
    }

    return (
      <div className="mx-auto max-w-sm p-6">
        <Field id="otp-composed" invalid={Boolean(error)}>
          <Field.Label>Mobile verification code</Field.Label>
          <Field.Description>
            Enter the 6-digit code sent to your phone
          </Field.Description>
          <InputOTPGroup
            value={code}
            onValueChange={handleValueChange}
            onComplete={handleComplete}
          >
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
          {error && <Field.Error>{error}</Field.Error>}
        </Field>
      </div>
    )
  },
}

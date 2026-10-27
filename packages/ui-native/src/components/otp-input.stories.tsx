import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { Badge } from "./badge"
import { Button } from "./button"
import { Field } from "./field"
import { InputOTPGroup, InputOTPSlot } from "./otp-input"
import { Typography } from "./typography"

const meta = {
  title: "Components/InputOTP",
  component: InputOTPGroup,
} satisfies Meta<typeof InputOTPGroup>

export default meta
type Story = StoryObj<typeof meta>

function OtpInputDocumentationScreen() {
  const [code, setCode] = React.useState("")
  const [completedCode, setCompletedCode] = React.useState<string | null>(null)
  const [isInvalid, setIsInvalid] = React.useState(false)
  const [alphaCode, setAlphaCode] = React.useState("")

  const handleVerify = (val: string) => {
    setCompletedCode(val)
    setIsInvalid(val === "000000")
  }

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          OTP Input Primitives
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 21: One-Time Password Input.
          Composed of InputOTPGroup and InputOTPSlot with 1-tap SMS autofill.
        </Typography>
      </View>

      <View className="mb-8 rounded-card border border-border bg-surface p-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Typography variant="heading-20" color="text">
            Interactive Verification Demo
          </Typography>
          <Badge
            variant={completedCode ? "success" : "neutral"}
            label={completedCode ? "Completed" : "Awaiting Code"}
          />
        </View>

        <Typography variant="body-14" color="text-muted" className="mb-4">
          Enter code (enter "000000" to trigger error shake &amp; haptics):
        </Typography>

        <Field id="interactive-otp" invalid={isInvalid}>
          <Field.Label>Verification Code</Field.Label>
          <InputOTPGroup
            value={code}
            onValueChange={(val) => {
              setCode(val)
              setIsInvalid(false)
            }}
            onComplete={handleVerify}
            invalid={isInvalid}
          >
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
          </InputOTPGroup>
          {isInvalid ? (
            <Field.Error>
              Invalid verification code. Please check your SMS.
            </Field.Error>
          ) : (
            <Field.Description>
              We sent a 6-digit code to +91 98765 43210.
            </Field.Description>
          )}
        </Field>

        {Boolean(completedCode) && !isInvalid ? (
          <View className="mt-4 rounded-button bg-status-approved-bg p-3">
            <Typography variant="body-14" color="status-approved">
              Code verified successfully: {completedCode}
            </Typography>
          </View>
        ) : null}

        <View className="mt-4 flex-row gap-2">
          <Button
            variant="secondary"
            size="sm"
            onPress={() => {
              setCode("")
              setCompletedCode(null)
              setIsInvalid(false)
            }}
          >
            <Button.Label>Reset</Button.Label>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => {
              setCode("123456")
              handleVerify("123456")
            }}
          >
            <Button.Label>Fill 123456</Button.Label>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => {
              setCode("000000")
              handleVerify("000000")
            }}
          >
            <Button.Label>Trigger Error (000000)</Button.Label>
          </Button>
        </View>
      </View>

      <View className="mb-8 rounded-card border border-border bg-surface p-4">
        <Typography variant="heading-20" color="text" className="mb-2">
          Alphanumeric (type="text", length 4)
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mb-4">
          Allows uppercase alphanumeric letters and numbers.
        </Typography>
        <InputOTPGroup
          type="text"
          value={alphaCode}
          onValueChange={setAlphaCode}
          length={4}
        >
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </View>
    </ScrollView>
  )
}

export const Documentation: Story = {
  render: () => <OtpInputDocumentationScreen />,
}

export const Default: Story = {
  render: () => {
    const [val, setVal] = React.useState("")
    return (
      <View className="flex-1 items-center justify-center bg-bg p-4">
        <InputOTPGroup value={val} onValueChange={setVal}>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </View>
    )
  },
}

export const PartiallyFilled: Story = {
  render: () => (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <InputOTPGroup defaultValue="481">
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
      </InputOTPGroup>
    </View>
  ),
}

export const Completed: Story = {
  render: () => (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <InputOTPGroup defaultValue="839201">
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
      </InputOTPGroup>
    </View>
  ),
}

export const WithError: Story = {
  render: () => (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Field id="otp-error" invalid>
        <Field.Label>Security Code</Field.Label>
        <InputOTPGroup defaultValue="999999" invalid>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
        <Field.Error>The code you entered has expired</Field.Error>
      </Field>
    </View>
  ),
}

export const Disabled: Story = {
  render: () => (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Field id="otp-disabled" disabled>
        <Field.Label>Verification Code (Sent)</Field.Label>
        <InputOTPGroup defaultValue="123456" disabled>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </Field>
    </View>
  ),
}

export const AlphanumericText: Story = {
  render: () => {
    const [val, setVal] = React.useState("AB")
    return (
      <View className="flex-1 items-center justify-center bg-bg p-4">
        <InputOTPGroup
          type="text"
          value={val}
          onValueChange={setVal}
          length={4}
        >
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </View>
    )
  },
}

export const ComposedWithField: Story = {
  render: () => {
    const [code, setCode] = React.useState("")
    const [error, setError] = React.useState<string | null>(null)

    const handleValueChange = (val: string) => {
      setCode(val)
      if (val.length < 6) {
        setError(null)
      } else if (val.length === 6) {
        if (val !== "123456") {
          setError("Invalid verification code (hint: try 123456)")
        } else {
          setError(null)
        }
      }
    }

    const handleComplete = (completedCode: string) => {
      if (completedCode !== "123456") {
        setError("Invalid verification code (hint: try 123456)")
      } else {
        setError(null)
      }
    }

    return (
      <View className="flex-1 items-center justify-center bg-bg p-4">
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
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
            <InputOTPSlot />
          </InputOTPGroup>
          {error ? <Field.Error>{error}</Field.Error> : null}
        </Field>
      </View>
    )
  },
}

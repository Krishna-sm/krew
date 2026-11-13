import type { Meta, StoryObj } from "@storybook/react-native"

import { VerifyOtpScreen } from "../components/verify-otp-screen"
import { createStorybookAction } from "./mock-actions"

const meta = {
  title: "Features/Auth/VerifyOtpScreen",
  component: VerifyOtpScreen,
} satisfies Meta<typeof VerifyOtpScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    phoneNumber: "+91 98765 43210",
    loading: false,
    errorMessage: null,
    attemptsLeft: 3,
    onVerify: createStorybookAction("Verify Code"),
    onResend: createStorybookAction("Resend Code"),
    onChangeNumber: createStorybookAction("Change / Edit Number"),
  },
}

export const Loading: Story = {
  args: {
    phoneNumber: "+91 98765 43210",
    loading: true,
    errorMessage: null,
    attemptsLeft: 3,
    onVerify: createStorybookAction("Verify Code"),
    onResend: createStorybookAction("Resend Code"),
    onChangeNumber: createStorybookAction("Change / Edit Number"),
  },
}

export const WithInvalidCodeError: Story = {
  args: {
    phoneNumber: "+91 98765 43210",
    loading: false,
    errorMessage: "Invalid code. 2 attempts left.",
    attemptsLeft: 2,
    onVerify: createStorybookAction("Verify Code"),
    onResend: createStorybookAction("Resend Code"),
    onChangeNumber: createStorybookAction("Change / Edit Number"),
  },
}

export const LockedOut: Story = {
  args: {
    phoneNumber: "+91 98765 43210",
    loading: false,
    errorMessage: "Too many attempts. Try again in a few minutes.",
    attemptsLeft: 0,
    onVerify: createStorybookAction("Verify Code"),
    onResend: createStorybookAction("Resend Code"),
    onChangeNumber: createStorybookAction("Change / Edit Number"),
  },
}

export const RateLimitedAlert: Story = {
  args: {
    phoneNumber: "+91 98765 43210",
    loading: false,
    rateLimited: true,
    attemptsLeft: 0,
    onRateLimitDismiss: createStorybookAction("Dismiss Rate Limit Alert"),
    onVerify: createStorybookAction("Verify Code"),
    onResend: createStorybookAction("Resend Code"),
    onChangeNumber: createStorybookAction("Change / Edit Number"),
  },
}

import type { Meta, StoryObj } from "@storybook/react-native"

import { LoginScreen } from "../components/login-screen"
import { createStorybookAction } from "./mock-actions"

const meta = {
  title: "Features/Auth/LoginScreen",
  component: LoginScreen,
} satisfies Meta<typeof LoginScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    defaultValues: { country: "IN", phone: "" },
    loading: false,
    errorMessage: null,
    onSendCode: createStorybookAction("Send Code"),
  },
}

export const FilledValid: Story = {
  args: {
    defaultValues: { country: "IN", phone: "9876543210" },
    loading: false,
    errorMessage: null,
    onSendCode: createStorybookAction("Send Code"),
  },
}

export const Loading: Story = {
  args: {
    defaultValues: { country: "IN", phone: "9876543210" },
    loading: true,
    errorMessage: null,
    onSendCode: createStorybookAction("Send Code"),
  },
}

export const WithErrorMessage: Story = {
  args: {
    defaultValues: { country: "IN", phone: "9876543210" },
    loading: false,
    errorMessage: "Too many attempts. Try again in a few minutes.",
    onSendCode: createStorybookAction("Send Code"),
  },
}

export const Hindi: Story = {
  globals: { locale: "hi" },
  args: {
    defaultValues: { country: "IN", phone: "" },
    loading: false,
    errorMessage: null,
    onSendCode: createStorybookAction("Send Code"),
  },
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { AuthShell } from "../components/auth-shell"
import { VerifyOtpScreen } from "../components/verify-otp-screen"
import type { SendCodeResult, VerifyCodeResult } from "../lib/auth-gateway"

const verifyCode = (result: VerifyCodeResult) =>
  fn(async (): Promise<VerifyCodeResult> => result)

const sendCode = (result: SendCodeResult) =>
  fn(async (): Promise<SendCodeResult> => result)

const meta = {
  title: "Features/Auth/Verify OTP",
  component: VerifyOtpScreen,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <AuthShell>
        <Story />
      </AuthShell>
    ),
  ],
  args: {
    phoneNumber: "+91 98765 43210",
    sentAt: Date.now(),
    onVerify: verifyCode("verified"),
    onResend: sendCode("sent"),
    onChangeNumber: fn(),
  },
} satisfies Meta<typeof VerifyOtpScreen>

export default meta
type Story = StoryObj<typeof meta>

const RESEND_READY = { sentAt: 0 }

export const Default: Story = {
  args: { sentAt: Date.now() },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "Enter your code" })
    ).toBeVisible()
    await expect(
      canvas.getByText("Enter the 6-digit code sent to", { exact: false })
    ).toHaveTextContent("+91 98765 43210")
    const slots = canvas.getAllByRole("textbox")
    await expect(slots).toHaveLength(6)
    await expect(slots[0]).toHaveFocus()
    await expect(slots[0]).toHaveAttribute("autocomplete", "one-time-code")
    await expect(
      canvas.getByText(/Resend code in (?:[0-2]:\d\d)/)
    ).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Resend code" })
    ).not.toBeInTheDocument()
  },
}

export const AutoSubmitsFullCode: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.keyboard("482913")
    await waitFor(() => expect(args.onVerify).toHaveBeenCalledWith("482913"))
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Verify" })).toBeDisabled()
    )
  },
}

export const PastedCode: Story = {
  play: async ({ args }) => {
    await userEvent.paste("482913")
    await waitFor(() => expect(args.onVerify).toHaveBeenCalledWith("482913"))
  },
}

export const IncompleteCode: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.keyboard("4829")
    await userEvent.click(canvas.getByRole("button", { name: "Verify" }))
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Enter the 6-digit code."
    )
    await expect(args.onVerify).not.toHaveBeenCalled()
  },
}

export const InvalidCode: Story = {
  args: { onVerify: verifyCode("invalid-code") },
  play: async ({ canvas }) => {
    await userEvent.keyboard("000000")
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Invalid or expired code."
    )
    const slots = canvas.getAllByRole("textbox")
    for (const slot of slots) await expect(slot).toHaveValue("")
    await waitFor(() => expect(slots[0]).toHaveFocus())
    await userEvent.keyboard("4")
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument()
  },
}

export const TooManyAttempts: Story = {
  args: {
    ...RESEND_READY,
    onVerify: verifyCode("too-many-attempts"),
  },
  play: async ({ canvas, args }) => {
    await userEvent.keyboard("000000")
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Too many attempts. Try again in a few minutes."
    )
    for (const slot of canvas.getAllByRole("textbox")) {
      await expect(slot).toBeDisabled()
    }
    await expect(canvas.getByRole("button", { name: "Verify" })).toBeDisabled()

    await userEvent.click(canvas.getByRole("button", { name: "Resend code" }))
    await waitFor(() => expect(args.onResend).toHaveBeenCalledTimes(1))
    const slots = canvas.getAllByRole("textbox")
    await waitFor(() => expect(slots[0]).toBeEnabled())
    await waitFor(() => expect(slots[0]).toHaveFocus())
  },
}

export const Verifying: Story = {
  args: {
    onVerify: fn((): Promise<VerifyCodeResult> => new Promise(() => {})),
  },
  play: async ({ canvas }) => {
    await userEvent.keyboard("482913")
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Verify" })).toBeDisabled()
    )
    await expect(
      canvas.getByRole("button", { name: "Edit mobile number" })
    ).toBeDisabled()
  },
}

export const Unavailable: Story = {
  args: { onVerify: verifyCode("unavailable") },
  play: async ({ canvas }) => {
    await userEvent.keyboard("482913")
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "We couldn't check the code. Check your connection and try again."
    )
  },
}

export const ResendCode: Story = {
  args: RESEND_READY,
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Resend code" }))
    await waitFor(() => expect(args.onResend).toHaveBeenCalledTimes(1))
    await expect(await canvas.findByRole("status")).toHaveTextContent(
      "We sent a new code to +91 98765 43210."
    )
  },
}

export const ResendRateLimited: Story = {
  args: { ...RESEND_READY, onResend: sendCode("rate-limited") },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Resend code" }))
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Too many attempts. Try again in a few minutes."
    )
  },
}

export const EditNumber: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Edit mobile number" })
    )
    await expect(args.onChangeNumber).toHaveBeenCalledTimes(1)
  },
}

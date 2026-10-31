import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { AuthShell } from "../components/auth-shell"
import { LoginScreen } from "../components/login-screen"
import type { SendCodeResult } from "../lib/auth-gateway"

const sendCode = (result: SendCodeResult) =>
  fn(async (): Promise<SendCodeResult> => result)

const meta = {
  title: "Features/Auth/Login",
  component: LoginScreen,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <AuthShell>
        <Story />
      </AuthShell>
    ),
  ],
  args: { onSendCode: sendCode("sent") },
} satisfies Meta<typeof LoginScreen>

export default meta
type Story = StoryObj<typeof meta>

const page = within(document.body)

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "Sign in to Krew" })
    ).toBeVisible()
    const phone = canvas.getByLabelText("Mobile number")
    await expect(phone).toHaveAttribute("type", "tel")
    await expect(phone).toHaveAttribute("autocomplete", "tel-national")
    await expect(phone).toHaveFocus()
    await expect(phone).toHaveAccessibleDescription(
      "We'll email you a 6-digit code."
    )
    await expect(
      canvas.getByRole("combobox", { name: "Country code" })
    ).toHaveTextContent("+91")
  },
}

export const Hindi: Story = {
  globals: { locale: "hi" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "क्रू में साइन इन करें" })
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "कोड भेजें" })
    ).toBeVisible()
  },
}

export const EmptySubmit: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Send code" }))
    const phone = canvas.getByLabelText("Mobile number")
    await waitFor(() => expect(phone).toHaveAttribute("aria-invalid", "true"))
    await expect(phone).toHaveAccessibleDescription(
      "Please enter your mobile number."
    )
    await expect(phone).toHaveFocus()
    await expect(args.onSendCode).not.toHaveBeenCalled()
  },
}

export const InvalidNumber: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByLabelText("Mobile number"), "12345")
    await userEvent.click(canvas.getByRole("button", { name: "Send code" }))
    await expect(
      await canvas.findByText(
        "Please enter a valid mobile number for the selected country."
      )
    ).toBeVisible()
    await expect(args.onSendCode).not.toHaveBeenCalled()
  },
}

export const PastedInternationalNumber: Story = {
  play: async ({ canvas, args }) => {
    const phone = canvas.getByLabelText("Mobile number")
    await userEvent.click(phone)
    await userEvent.paste("+91 98765 43210")
    await expect(phone).toHaveValue("+91 98765 43210")
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(args.onSendCode).toHaveBeenCalledWith({
        country: "IN",
        phone: "+91 98765 43210",
      })
    )
  },
}

export const CountryChangeKeepsNumber: Story = {
  play: async ({ canvas, args }) => {
    const phone = canvas.getByLabelText("Mobile number")
    await userEvent.type(phone, "4155552671")
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Country code" })
    )
    await userEvent.click(
      await page.findByRole("option", { name: /United States/ })
    )
    await expect(phone).toHaveValue("4155552671")
    await userEvent.click(canvas.getByRole("button", { name: "Send code" }))
    await waitFor(() =>
      expect(args.onSendCode).toHaveBeenCalledWith({
        country: "US",
        phone: "4155552671",
      })
    )
  },
}

export const Sending: Story = {
  args: {
    onSendCode: fn((): Promise<SendCodeResult> => new Promise(() => {})),
  },
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByLabelText("Mobile number"), "9876543210")
    await userEvent.click(canvas.getByRole("button", { name: "Send code" }))
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Send code" })).toBeDisabled()
    )
    await userEvent.type(canvas.getByLabelText("Mobile number"), "{Enter}")
    await expect(args.onSendCode).toHaveBeenCalledTimes(1)
  },
}

export const RateLimited: Story = {
  args: { onSendCode: sendCode("rate-limited") },
  play: async ({ canvas }) => {
    const phone = canvas.getByLabelText("Mobile number")
    await userEvent.type(phone, "9876543210")
    await userEvent.click(canvas.getByRole("button", { name: "Send code" }))
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Too many attempts. Try again in a few minutes."
    )
    await expect(phone).toHaveValue("9876543210")
  },
}

export const Unavailable: Story = {
  args: { onSendCode: sendCode("unavailable") },
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByLabelText("Mobile number"), "9876543210")
    const send = canvas.getByRole("button", { name: "Send code" })
    await userEvent.click(send)
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "We couldn't send the code. Check your connection and try again."
    )
    await userEvent.click(send)
    await waitFor(() => expect(args.onSendCode).toHaveBeenCalledTimes(2))
  },
}

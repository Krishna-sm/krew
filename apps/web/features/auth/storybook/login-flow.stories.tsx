import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { LoginFlow } from "../components/login-flow"
import type { AuthGateway } from "../lib/auth-gateway"

const CODE = "482913"

const gateway: AuthGateway = {
  sendCode: fn(async () => "sent" as const),
  verifyCode: fn(async (_phoneNumber: string, code: string) =>
    code === CODE ? ("verified" as const) : ("invalid-code" as const)
  ),
}

const meta = {
  title: "Features/Auth/Login flow",
  component: LoginFlow,
  parameters: { layout: "fullscreen" },
  args: { gateway, onSignedIn: fn() },
} satisfies Meta<typeof LoginFlow>

export default meta
type Story = StoryObj<typeof meta>

export const SignsIn: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByLabelText("Mobile number"), "098765 43210")
    await userEvent.click(canvas.getByRole("button", { name: "Send code" }))

    await expect(
      await canvas.findByRole("heading", { name: "Enter your code" })
    ).toBeVisible()
    await expect(args.gateway.sendCode).toHaveBeenLastCalledWith(
      "+919876543210"
    )
    await expect(canvas.getByText("+91 98765 43210")).toBeVisible()

    await userEvent.click(
      canvas.getByRole("button", { name: "Edit mobile number" })
    )
    const phone = await canvas.findByLabelText("Mobile number")
    await expect(phone).toHaveValue("098765 43210")
    await userEvent.click(canvas.getByRole("button", { name: "Send code" }))

    await canvas.findByRole("heading", { name: "Enter your code" })
    await userEvent.keyboard("000000")
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Invalid or expired code."
    )
    await expect(args.onSignedIn).not.toHaveBeenCalled()

    await waitFor(() => expect(canvas.getAllByRole("textbox")[0]).toHaveFocus())
    await userEvent.keyboard(CODE)
    await waitFor(() => expect(args.onSignedIn).toHaveBeenCalledTimes(1))
    await expect(args.gateway.verifyCode).toHaveBeenLastCalledWith(
      "+919876543210",
      CODE
    )
  },
}

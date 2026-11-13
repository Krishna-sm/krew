import type { Meta, StoryObj } from "@storybook/react-native"

import { AuthFlow } from "../components/auth-flow"
import { createStorybookAction } from "./mock-actions"

const meta = {
  title: "Features/Auth/AuthFlow",
  component: AuthFlow,
} satisfies Meta<typeof AuthFlow>

export default meta
type Story = StoryObj<typeof meta>

export const InteractiveSimulator: Story = {
  args: {
    mockDelayMs: 400,
    onSuccess: createStorybookAction(
      "Signed in successfully! (router.replace('/'))"
    ),
  },
}

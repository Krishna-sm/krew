import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { OnboardingScreen } from "../components/onboarding-screen"

const meta = {
  title: "Features/Onboarding",
  component: OnboardingScreen,
} satisfies Meta<typeof OnboardingScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    onContinue: createStorybookAction("Sign In tapped (router.push('/login'))"),
  },
}

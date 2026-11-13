import type { Meta, StoryObj } from "@storybook/react-native"

import { SplashScreen } from "../components/splash-screen"

const meta = {
  title: "Features/Splash",
  component: SplashScreen,
} satisfies Meta<typeof SplashScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

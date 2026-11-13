import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { KudosHeartIllustration } from "./empty"
import { LocationIllustration } from "./location"
import {
  type ConnectionIllustrationProps,
  RadarIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
} from "./network"
import {
  FallenDotIllustration,
  FourOhFourIllustration,
  WanderingPeriodIllustration,
} from "./not-found"
import { ForcedUpdateIllustration, RingFillIllustration } from "./update"

const meta = {
  title: "Illustrations/System states",
  component: SignalHuntIllustration,
} satisfies Meta<typeof SignalHuntIllustration>

export default meta
type Story = StoryObj<typeof meta>

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <View className="w-60">{children}</View>
    </View>
  )
}

const statusControl = {
  args: { status: "offline" },
  argTypes: {
    status: {
      control: { type: "radio" },
      options: ["offline", "reconnecting", "online"],
    },
  },
} as const

export const SignalHunt: Story = {
  ...statusControl,
  render: (args: ConnectionIllustrationProps) => (
    <Frame>
      <SignalHuntIllustration {...args} />
    </Frame>
  ),
}

export const UnpluggedDot: Story = {
  ...statusControl,
  render: (args: ConnectionIllustrationProps) => (
    <Frame>
      <UnpluggedDotIllustration {...args} />
    </Frame>
  ),
}

export const Radar: Story = {
  ...statusControl,
  render: (args: ConnectionIllustrationProps) => (
    <Frame>
      <RadarIllustration {...args} />
    </Frame>
  ),
}

export const KudosHeart: Story = {
  render: () => (
    <Frame>
      <KudosHeartIllustration />
    </Frame>
  ),
}

export const FourOhFour: Story = {
  name: "4 · mark · 4",
  render: () => (
    <Frame>
      <FourOhFourIllustration />
    </Frame>
  ),
}

export const FallenDot: Story = {
  render: () => (
    <Frame>
      <FallenDotIllustration />
    </Frame>
  ),
}

export const WanderingPeriod: Story = {
  render: () => (
    <Frame>
      <WanderingPeriodIllustration />
    </Frame>
  ),
}

function RingFillDemo() {
  const [progress, setProgress] = React.useState<number | undefined>()
  React.useEffect(() => {
    const tick = setInterval(
      () =>
        setProgress((p) =>
          p === undefined ? 0 : p >= 1 ? undefined : Math.min(1, p + 0.1)
        ),
      400
    )
    return () => clearInterval(tick)
  }, [])
  return <RingFillIllustration progress={progress} />
}

export const RingFill: Story = {
  render: () => (
    <Frame>
      <RingFillDemo />
    </Frame>
  ),
}

export const ForcedUpdate: Story = {
  render: () => (
    <Frame>
      <ForcedUpdateIllustration />
    </Frame>
  ),
}

export const LocationRequired: Story = {
  render: () => (
    <Frame>
      <LocationIllustration />
    </Frame>
  ),
}

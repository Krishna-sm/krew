import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import {
  ErrorIllustration,
  FallenDotIllustration,
  KudosHeartIllustration,
  NotFoundIllustration,
  RadarIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
  WanderingPeriodIllustration,
} from "."

const meta = {
  title: "Illustrations/System states",
  component: SignalHuntIllustration,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SignalHuntIllustration>

export default meta
type Story = StoryObj<typeof meta>

// Every illustration is decorative: one hidden, unfocusable SVG, so screen
// readers skip it and the surrounding copy carries the meaning.
const expectDecorativeArt: Story["play"] = async ({ canvasElement }) => {
  const svgs = canvasElement.querySelectorAll("svg.krew-illustration")
  await expect(svgs).toHaveLength(1)
  const [svg] = svgs
  await expect(svg).toHaveAttribute("aria-hidden", "true")
  await expect(svg).toHaveAttribute("focusable", "false")
  await expect(svg).toHaveAttribute("viewBox")
  await expect(svg?.getBoundingClientRect().width).toBeGreaterThan(0)
}

const statusControl = {
  args: { status: "offline" },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["offline", "reconnecting", "online"],
    },
  },
} as const

export const SignalHunt: Story = {
  ...statusControl,
  render: (args) => <SignalHuntIllustration {...args} />,
  play: expectDecorativeArt,
}

export const UnpluggedDot: Story = {
  ...statusControl,
  render: (args) => <UnpluggedDotIllustration {...args} />,
  play: expectDecorativeArt,
}

export const Radar: Story = {
  ...statusControl,
  render: (args) => <RadarIllustration {...args} />,
  play: expectDecorativeArt,
}

export const KudosHeart: Story = {
  render: () => <KudosHeartIllustration />,
  play: expectDecorativeArt,
}

export const FourOhFour: Story = {
  name: "Not Found (404)",
  render: () => <NotFoundIllustration />,
  play: expectDecorativeArt,
}

export const ErrorStateArt: Story = {
  name: "Error state",
  render: () => <ErrorIllustration />,
  play: expectDecorativeArt,
}

export const FallenDot: Story = {
  render: () => <FallenDotIllustration />,
  play: expectDecorativeArt,
}

export const WanderingPeriod: Story = {
  render: () => <WanderingPeriodIllustration />,
  play: expectDecorativeArt,
}

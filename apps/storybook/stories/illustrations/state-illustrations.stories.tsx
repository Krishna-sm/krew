import {
  FallenDotIllustration,
  FourOhFourIllustration,
  KudosHeartIllustration,
  RadarIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
  WanderingPeriodIllustration,
} from "@krew/ui/illustration"
import type { Meta, StoryObj } from "@storybook/react-vite"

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
}

export const UnpluggedDot: Story = {
  ...statusControl,
  render: (args) => <UnpluggedDotIllustration {...args} />,
}

export const Radar: Story = {
  ...statusControl,
  render: (args) => <RadarIllustration {...args} />,
}

export const KudosHeart: Story = {
  render: () => <KudosHeartIllustration />,
}

export const FourOhFour: Story = {
  name: "4 · mark · 4",
  render: () => <FourOhFourIllustration />,
}

export const FallenDot: Story = {
  render: () => <FallenDotIllustration />,
}

export const WanderingPeriod: Story = {
  render: () => <WanderingPeriodIllustration />,
}

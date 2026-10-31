import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"
import { Typography } from "../typography"
import { Playground } from "./playground"

const meta = {
  title: "Components/Playground",
  component: Playground,
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof Playground>

export default meta
type Story = StoryObj<typeof meta>

export const Framed: Story = {
  render: () => (
    <div className="h-[500px] w-full flex flex-col bg-bg text-text p-2">
      <Playground variant="framed" className="p-6">
        <Typography variant="heading-20" className="font-semibold">
          Framed Canvas
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-2">
          Pure layout wrapper for web dashboard screens.
        </Typography>
      </Playground>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Framed Canvas")).toBeInTheDocument()
    await expect(
      canvasElement.querySelector('[data-variant="framed"]')
    ).toBeInTheDocument()
  },
}

export const Flush: Story = {
  render: () => (
    <div className="h-[500px] w-full flex flex-col bg-bg text-text">
      <Playground variant="flush" className="p-6">
        <Typography variant="heading-20" className="font-semibold">
          Flush Canvas
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-2">
          Edge-to-edge canvas without borders or outer margins.
        </Typography>
      </Playground>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Flush Canvas")).toBeInTheDocument()
    await expect(
      canvasElement.querySelector('[data-variant="flush"]')
    ).toBeInTheDocument()
  },
}

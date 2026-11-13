import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { Avatar } from "../avatar"
import { Button } from "../button"
import { Icon } from "../icon"
import { Typography } from "../typography"
import { Topbar } from "./topbar"

const meta = {
  title: "Components/Topbar",
  component: Topbar,
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof Topbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Topbar>
      <Topbar.Left>
        <Typography
          variant="body-14-medium"
          className="font-semibold text-text"
        >
          Krew Workspace
        </Typography>
      </Topbar.Left>
      <Topbar.Right>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Notifications"
          className="size-8 p-0"
        >
          <Icon name="Bell" size="sm" />
        </Button>
        <Avatar name="Alex Morgan" size="sm" />
      </Topbar.Right>
    </Topbar>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Krew Workspace")).toBeInTheDocument()
    await expect(canvas.getByLabelText("Notifications")).toBeInTheDocument()
  },
}

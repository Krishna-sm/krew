import type { AvatarSize } from "@krew/ui-shared/avatar"
import { Avatar, AvatarGroup } from "@krew/ui/components/avatar"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"
import { BROKEN_SRC, PEOPLE, portrait } from "../image/image-fixtures"

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  parameters: {
    layout: "padded",
  },
  args: {
    src: portrait(0),
    name: "Aarav Sharma",
    size: "md",
  },
  argTypes: {
    size: { control: "select", options: ["xs", "sm", "md", "lg"] },
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

const SIZES: AvatarSize[] = ["xs", "sm", "md", "lg"]

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole("img", { name: "Aarav Sharma" })
    ).toBeVisible()
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="space-y-4">
      {[
        { label: "Photo", src: portrait(1), name: "Priya Nair" },
        { label: "Initials", src: null, name: "Priya Nair" },
        { label: "No name", src: null, name: undefined },
      ].map((row) => (
        <div key={row.label} className="flex items-center gap-4">
          <Typography variant="caption-12" color="text-muted" className="w-16">
            {row.label}
          </Typography>
          {SIZES.map((size) => (
            <Avatar key={size} src={row.src} name={row.name} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Fallback: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar src={BROKEN_SRC} name="Rahul Verma" testID="broken" />
      <Avatar src="" name="Sneha Iyer" />
      <Avatar
        src={null}
        name="Vikram Rao"
        fallback={
          <div className="flex size-full items-center justify-center bg-accent-violet-soft">
            <Icon name="User" size="sm" color="accent-violet-text" />
          </div>
        }
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() =>
      expect(canvas.getByTestId("broken").querySelector("img")).toBeNull()
    )
    await expect(
      canvas.getByRole("img", { name: "Rahul Verma" })
    ).toHaveTextContent("RV")
    await expect(
      canvas.getByRole("img", { name: "Sneha Iyer" })
    ).toHaveTextContent("SI")
  },
}

export const Group: Story = {
  render: () => (
    <div className="space-y-4">
      {[2, 3, 8].map((count) => (
        <AvatarGroup key={count} max={3} size="sm" label="Approvers">
          {PEOPLE.slice(0, count).map((name, index) => (
            <Avatar key={name} src={portrait(index)} name={name} />
          ))}
        </AvatarGroup>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole("group", {
        name: "Approvers: Aarav Sharma and Priya Nair",
      })
    ).toBeVisible()
    await expect(
      canvas.getByRole("group", {
        name: "Approvers: Aarav Sharma, Priya Nair, Rahul Verma and 5 more",
      })
    ).toHaveTextContent("+5")
  },
}

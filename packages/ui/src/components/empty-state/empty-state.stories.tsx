import { EMPTY_STATE_MEDIA } from "@krew/ui-shared/empty-state"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { EmptyState } from "./empty-state"

const meta: Meta<typeof EmptyState> = {
  title: "Components/EmptyState",
  component: EmptyState,
  parameters: { layout: "padded" },
  args: {
    media: "not-found",
    title: "Page not found",
    description:
      "The link you followed may be broken, or the resource has been removed.",
    action: {
      children: "Go to Dashboard",
      variant: "primary",
    },
    variant: "card",
  },
  argTypes: {
    media: {
      control: "select",
      options: EMPTY_STATE_MEDIA,
    },
    variant: {
      control: "inline-radio",
      options: ["card", "transparent"],
    },
  },
}

export default meta
type Story = StoryObj<typeof EmptyState>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Page not found")).toBeVisible()
    await expect(
      canvas.getByText(
        "The link you followed may be broken, or the resource has been removed."
      )
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Go to Dashboard" })
    ).toBeEnabled()
  },
}

export const Transparent: Story = {
  args: {
    variant: "transparent",
    media: "not-found",
    title: "Department not found",
    description: "The department does not exist in the company directory.",
    action: {
      children: "Back to Departments",
      variant: "primary",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Department not found")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Back to Departments" })
    ).toBeEnabled()
  },
}

export const ErrorState: Story = {
  args: {
    media: "error",
    title: "Couldn't load items",
    description: "Check your connection and try again.",
    action: {
      children: "Retry",
      variant: "secondary",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Couldn't load items")).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Retry" })).toBeEnabled()
  },
}

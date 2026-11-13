import type { Meta } from "@storybook/react-vite"
import { expect, screen, userEvent, waitFor } from "storybook/test"

import { toast, TOAST_POSITIONS, Toaster } from "./toast"

export const toasterMeta = {
  component: Toaster,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    position: {
      control: "select",
      options: TOAST_POSITIONS,
      description: "Default position for every toast",
    },
  },
  args: {
    position: "top-right",
  },
  decorators: [
    (Story, { args }) => (
      <>
        <Story />
        <Toaster position={args.position} />
      </>
    ),
  ],
  beforeEach: () => {
    toast.dismiss()
  },
} satisfies Omit<Meta<typeof Toaster>, "title">

export const visibleToasts = () => [
  ...document.querySelectorAll<HTMLElement>("[data-toast]:not([data-closing])"),
]

export const showOne = async (label: string) => {
  await userEvent.click(screen.getByRole("button", { name: label }))
  return waitFor(() => {
    const [item] = visibleToasts()
    expect(item).toBeDefined()
    return item!
  })
}

export const iconOf = (item: HTMLElement) =>
  item.querySelector("[data-testid='toast-icon']")

export const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms))

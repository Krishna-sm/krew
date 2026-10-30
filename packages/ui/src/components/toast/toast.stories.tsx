import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"
import { Button } from "../button"
import { toast, TOAST_POSITIONS, Toaster, type ToastPosition } from "./toast"

const meta = {
  title: "Components/Toast",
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
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

const visibleToasts = () => [
  ...document.querySelectorAll<HTMLElement>("[data-toast]:not([data-closing])"),
]

const showOne = async (label: string) => {
  await userEvent.click(screen.getByRole("button", { name: label }))
  return waitFor(() => {
    const [item] = visibleToasts()
    expect(item).toBeDefined()
    return item!
  })
}

const iconOf = (item: HTMLElement) =>
  item.querySelector("[data-testid='toast-icon']")

export const Default: Story = {
  render: () => (
    <Button onClick={() => toast("Copied to clipboard")}>Show toast</Button>
  ),
  play: async () => {
    const item = await showOne("Show toast")
    await expect(item).toHaveTextContent("Copied to clipboard")
    await expect(item).toHaveAttribute("role", "status")
    await expect(iconOf(item)).toBeNull()
  },
}

export const Success: Story = {
  render: () => (
    <Button onClick={() => toast.success("Leave request sent")}>
      Show success
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show success")
    await expect(iconOf(item)).toHaveClass("text-status-approved")
    await expect(item).toHaveTextContent("Success: Leave request sent")
  },
}

export const Info: Story = {
  render: () => (
    <Button onClick={() => toast.info("Sync runs every 15 minutes")}>
      Show info
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show info")
    await expect(iconOf(item)).toHaveClass("text-status-upcoming")
    await expect(item).toHaveTextContent("Info: Sync runs every 15 minutes")
  },
}

export const Warning: Story = {
  render: () => (
    <Button onClick={() => toast.warning("You are offline")}>
      Show warning
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show warning")
    await expect(iconOf(item)).toHaveClass("text-status-pending")
    await expect(item).toHaveTextContent("Warning: You are offline")
  },
}

export const Error: Story = {
  render: () => (
    <Button
      variant="destructive"
      onClick={() => toast.error("Could not save changes")}
    >
      Show error
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show error")
    await expect(item).toHaveAttribute("role", "alert")
    await expect(iconOf(item)).toHaveClass("text-status-rejected")
  },
}

export const WithDescription: Story = {
  render: () => (
    <Button
      onClick={() =>
        toast.success("Copied to clipboard", {
          description: "The employee ID is ready to paste.",
        })
      }
    >
      Show with description
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show with description")
    const title = within(item).getByText("Copied to clipboard")
    const description = within(item).getByText(
      "The employee ID is ready to paste."
    )
    const titleBox = title.getBoundingClientRect()
    const descriptionBox = description.getBoundingClientRect()
    const descriptionLeft =
      descriptionBox.left +
      parseFloat(getComputedStyle(description).paddingLeft)
    await expect(descriptionBox.top).toBeGreaterThanOrEqual(titleBox.bottom)
    await expect(Math.abs(descriptionLeft - titleBox.left)).toBeLessThan(1)
  },
}

const restore = fn()

export const WithAction: Story = {
  render: () => (
    <Button
      onClick={() =>
        toast("Leave request withdrawn", {
          action: { label: "Undo", onClick: restore },
        })
      }
    >
      Show with action
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show with action")
    await userEvent.click(within(item).getByRole("button", { name: "Undo" }))
    await expect(restore).toHaveBeenCalledOnce()
    await waitFor(() => expect(visibleToasts()).toHaveLength(0))
  },
}

export const WithClose: Story = {
  render: () => (
    <Button onClick={() => toast("Draft saved", { dismissible: true })}>
      Show with close
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show with close")
    await userEvent.click(within(item).getByRole("button", { name: "Dismiss" }))
    await waitFor(() => expect(visibleToasts()).toHaveLength(0))
  },
}

export const Full: Story = {
  render: () => (
    <Button
      onClick={() =>
        toast.success("Copied to clipboard", {
          description: "The employee ID is ready to paste.",
          action: { label: "Undo", onClick: () => {} },
          dismissible: true,
        })
      }
    >
      Show full toast
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show full toast")
    const centerY = (element: Element) => {
      const box = element.getBoundingClientRect()
      return box.top + box.height / 2
    }
    const title = within(item).getByText("Copied to clipboard")
    const row = [
      iconOf(item)!,
      within(item).getByRole("button", { name: "Undo" }),
      within(item).getByRole("button", { name: "Dismiss" }),
    ]
    for (const part of row) {
      await expect(Math.abs(centerY(part) - centerY(title))).toBeLessThan(2)
    }
  },
}

export const LongContent: Story = {
  render: () => (
    <Button
      onClick={() =>
        toast.warning(
          "Your attendance for the week of 12 October could not be synced with payroll",
          {
            description:
              "We tried three times. Check your connection, then open Attendance and pull to refresh. If the problem continues, contact your HR partner so they can reconcile the week by hand before payroll closes on Friday.",
            action: { label: "Retry", onClick: () => {} },
            dismissible: true,
          }
        )
      }
    >
      Show long toast
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show long toast")
    const title = within(item).getByText(/could not be synced/)
    const description = within(item).getByText(/We tried three times/)
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(getComputedStyle(description).webkitLineClamp).toBe("2")
    await expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth)
  },
}

export const Stacking: Story = {
  args: { position: "bottom-center" },
  render: () => (
    <Button
      onClick={() => {
        for (const n of [1, 2, 3, 4, 5]) toast(`Punch ${n} saved`)
      }}
    >
      Show five
    </Button>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Show five" }))
    await waitFor(() =>
      expect(visibleToasts().map((item) => item.textContent)).toEqual([
        "Punch 5 saved",
        "Punch 4 saved",
        "Punch 3 saved",
      ])
    )
    const [front, ...behind] = visibleToasts()
    await expect(front).not.toHaveAttribute("data-behind")
    for (const item of behind) await expect(item).toHaveAttribute("data-behind")

    await userEvent.hover(front!)
    await waitFor(() =>
      expect(
        visibleToasts().filter((item) => item.hasAttribute("data-behind"))
      ).toHaveLength(0)
    )
    await waitFor(() => {
      const boxes = visibleToasts().map((item) => item.getBoundingClientRect())
      for (const [newer, older] of boxes
        .slice(0, -1)
        .map((box, i) => [box, boxes[i + 1]!])) {
        expect(older!.bottom).toBeLessThanOrEqual(newer!.top)
      }
    })
    await userEvent.unhover(front!)
  },
}

export const RepeatedPresses: Story = {
  render: () => (
    <Button onClick={() => toast.success("Leave request sent")}>
      Send leave request
    </Button>
  ),
  play: async () => {
    const button = screen.getByRole("button", { name: "Send leave request" })
    await userEvent.click(button)
    await userEvent.click(button)
    await userEvent.click(button)
    await waitFor(() => expect(visibleToasts()).toHaveLength(3))
  },
}

export const SameId: Story = {
  render: () => (
    <Button
      onClick={() => {
        toast.info("Copying…", { id: "clipboard" })
        toast.success("Copied to clipboard", { id: "clipboard" })
      }}
    >
      Copy twice
    </Button>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Copy twice" }))
    await waitFor(() => expect(visibleToasts()).toHaveLength(1))
    await expect(visibleToasts()[0]).toHaveTextContent("Copied to clipboard")
  },
}

export const Persistent: Story = {
  render: () => (
    <Button onClick={() => toast("You are offline", { duration: Infinity })}>
      Show persistent
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show persistent")
    await new Promise((resolve) => setTimeout(resolve, 600))
    await expect(item).not.toHaveAttribute("data-closing")
    await userEvent.click(within(item).getByRole("button", { name: "Dismiss" }))
    await waitFor(() => expect(visibleToasts()).toHaveLength(0))
  },
}

export const AutoDismiss: Story = {
  render: () => (
    <Button onClick={() => toast("Punch-in saved", { duration: 500 })}>
      Show short toast
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show short toast")
    await userEvent.unhover(item)
    await waitFor(() => expect(visibleToasts()).toHaveLength(0), {
      timeout: 2000,
    })
  },
}

export const PauseOnHover: Story = {
  render: () => (
    <Button onClick={() => toast("Hover to keep me", { duration: 500 })}>
      Show hover toast
    </Button>
  ),
  play: async () => {
    const item = await showOne("Show hover toast")
    await userEvent.hover(item)
    await new Promise((resolve) => setTimeout(resolve, 800))
    await expect(visibleToasts()).toHaveLength(1)
    await userEvent.unhover(item)
    await waitFor(() => expect(visibleToasts()).toHaveLength(0), {
      timeout: 2000,
    })
  },
}

export const Keyboard: Story = {
  render: () => (
    <Button
      onClick={() =>
        toast("Leave request withdrawn", {
          action: { label: "Undo", onClick: () => {} },
          dismissible: true,
        })
      }
    >
      Show keyboard toast
    </Button>
  ),
  play: async () => {
    const trigger = screen.getByRole("button", { name: "Show keyboard toast" })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(visibleToasts()).toHaveLength(1))
    await expect(trigger).toHaveFocus()

    await userEvent.keyboard("{F6}")
    const [item] = visibleToasts()
    await expect(item).toHaveFocus()
    await userEvent.tab()
    await expect(
      within(item!).getByRole("button", { name: "Undo" })
    ).toHaveFocus()
    await userEvent.tab()
    await expect(
      within(item!).getByRole("button", { name: "Dismiss" })
    ).toHaveFocus()
  },
}

export const Positions: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-3">
      {TOAST_POSITIONS.map((position) => (
        <Button
          key={position}
          variant="secondary"
          onClick={() => toast(`Toast at ${position}`, { position })}
        >
          {position}
        </Button>
      ))}
    </div>
  ),
  play: async () => {
    for (const position of TOAST_POSITIONS) {
      await userEvent.click(screen.getByRole("button", { name: position }))
    }
    const stackOf = (position: ToastPosition) =>
      document.querySelector(`[data-toast-position='${position}']`)!
    await waitFor(() => expect(visibleToasts()).toHaveLength(6))
    for (const position of TOAST_POSITIONS) {
      await expect(stackOf(position)).toHaveTextContent(`Toast at ${position}`)
    }
    const width = window.innerWidth
    const height = window.innerHeight
    const box = (position: ToastPosition) =>
      stackOf(position).querySelector("[data-toast]")!.getBoundingClientRect()
    await expect(box("top-left").top).toBeLessThan(height / 2)
    await expect(box("bottom-right").bottom).toBeGreaterThan(height / 2)
    await expect(box("top-right").right).toBeGreaterThan(width / 2)
    await expect(box("bottom-left").left).toBeLessThan(width / 2)
  },
}

export const PositionOverride: Story = {
  args: { position: "bottom-center" },
  render: () => (
    <Button
      onClick={() => {
        toast("Default position")
        toast("Overridden", { position: "top-right" })
      }}
    >
      Show both
    </Button>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Show both" }))
    await waitFor(() => expect(visibleToasts()).toHaveLength(2))
    await expect(
      document.querySelector("[data-toast-position='top-right']")
    ).toHaveTextContent("Overridden")
    await expect(
      document.querySelector("[data-toast-position='bottom-center']")
    ).toHaveTextContent("Default position")
  },
}

export const DismissAll: Story = {
  render: () => (
    <div className="flex gap-3">
      <Button
        onClick={() => {
          toast.success("Leave request sent")
          toast.info("Sync runs every 15 minutes")
          toast.warning("You are offline")
        }}
      >
        Show three
      </Button>
      <Button variant="secondary" onClick={() => toast.dismiss()}>
        Dismiss all
      </Button>
    </div>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Show three" }))
    await waitFor(() => expect(visibleToasts()).toHaveLength(3))
    await userEvent.click(screen.getByRole("button", { name: "Dismiss all" }))
    await waitFor(() => expect(visibleToasts()).toHaveLength(0))
  },
}

export const Recipes: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-3">
      <Button onClick={() => toast.success("Leave request sent")}>
        Leave request sent
      </Button>
      <Button onClick={() => toast.success("Punch-in saved")}>
        Punch-in saved
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.warning("You are offline")}
      >
        You are offline
      </Button>
      <Button
        variant="destructive"
        onClick={() =>
          toast.error("Could not save changes", {
            action: { label: "Retry", onClick: () => {} },
          })
        }
      >
        Could not save changes
      </Button>
    </div>
  ),
  play: async () => {
    const recipes = [
      ["Leave request sent", "Success: Leave request sent"],
      ["Punch-in saved", "Success: Punch-in saved"],
      ["You are offline", "Warning: You are offline"],
      ["Could not save changes", "Error: Could not save changesRetry"],
    ]
    for (const [label, text] of recipes) {
      await userEvent.click(screen.getByRole("button", { name: label }))
      await waitFor(() =>
        expect(visibleToasts().map((item) => item.textContent)).toContain(text)
      )
    }
  },
}

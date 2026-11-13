import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "../button"
import { toast, Toaster } from "./toast"
import { showOne, toasterMeta, visibleToasts } from "./toast.fixtures"

const meta = {
  title: "Components/Toast/Resilience",
  ...toasterMeta,
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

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
    await expect(title).toHaveClass("wrap-break-word")
    await expect(title).not.toHaveClass("truncate")
    await expect(getComputedStyle(description).webkitLineClamp).toBe("2")
    await expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth)
  },
}

export const RapidFire: Story = {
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

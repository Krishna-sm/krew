import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "../button"
import { toast, TOAST_POSITIONS, Toaster, type ToastPosition } from "./toast"
import { iconOf, showOne, toasterMeta, visibleToasts } from "./toast.fixtures"

const meta = {
  title: "Components/Toast",
  ...toasterMeta,
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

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

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-3">
      <Button onClick={() => toast.success("Leave request sent")}>
        Success
      </Button>
      <Button onClick={() => toast.info("Sync runs every 15 minutes")}>
        Info
      </Button>
      <Button onClick={() => toast.warning("You are offline")}>Warning</Button>
      <Button
        variant="destructive"
        onClick={() => toast.error("Could not save changes")}
      >
        Error
      </Button>
    </div>
  ),
  play: async () => {
    const cases = [
      [
        "Success",
        "Success: Leave request sent",
        "text-status-approved",
        "status",
      ],
      [
        "Info",
        "Info: Sync runs every 15 minutes",
        "text-status-upcoming",
        "status",
      ],
      ["Warning", "Warning: You are offline", "text-status-pending", "status"],
      [
        "Error",
        "Error: Could not save changes",
        "text-status-rejected",
        "alert",
      ],
    ] as const
    for (const [label, text, color, role] of cases) {
      toast.dismiss()
      const item = await showOne(label)
      await expect(item).toHaveTextContent(text)
      await expect(item).toHaveAttribute("role", role)
      await expect(iconOf(item)).toHaveClass(color)
    }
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
    await userEvent.click(within(item).getByRole("button", { name: "Dismiss" }))
    await waitFor(() => expect(visibleToasts()).toHaveLength(0))
  },
}

const save = (outcome: "success" | "error") => {
  const id = toast.loading("Saving leave request…")
  setTimeout(() => {
    if (outcome === "success") toast.success("Leave request sent", { id })
    else
      toast.error("Could not send leave request", {
        id,
        action: { label: "Retry", onClick: () => save("success") },
      })
  }, 1500)
}

export const Loading: Story = {
  render: () => (
    <div className="flex gap-3">
      <Button onClick={() => save("success")}>Send (succeeds)</Button>
      <Button variant="destructive" onClick={() => save("error")}>
        Send (fails)
      </Button>
    </div>
  ),
  play: async () => {
    const loading = await showOne("Send (succeeds)")
    await expect(loading).toHaveTextContent("Loading: Saving leave request…")
    await expect(iconOf(loading)).toHaveClass("animate-spin")
    await expect(
      within(loading).queryByRole("button", { name: "Dismiss" })
    ).toBeNull()
    await waitFor(
      () =>
        expect(visibleToasts()[0]).toHaveTextContent(
          "Success: Leave request sent"
        ),
      { timeout: 3000 }
    )
    await expect(visibleToasts()).toHaveLength(1)

    await userEvent.click(screen.getByRole("button", { name: "Send (fails)" }))
    await waitFor(
      () =>
        expect(
          visibleToasts().find((item) => item.getAttribute("role") === "alert")
        ).toHaveTextContent("Error: Could not send leave request"),
      { timeout: 3000 }
    )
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

export const LongTitle: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Button
        variant="destructive"
        onClick={() =>
          toast.error(
            'Department with name "Engineering and Infrastructure Platform Operations" already exists.'
          )
        }
      >
        Show long error toast
      </Button>
      <Button
        onClick={() =>
          toast.success(
            "Your changes have been saved successfully and all team members have been notified of the updates.",
            { dismissible: true }
          )
        }
      >
        Show long success toast
      </Button>
    </div>
  ),
  play: async () => {
    const item = await showOne("Show long error toast")
    await expect(item).toHaveTextContent(
      'Department with name "Engineering and Infrastructure Platform Operations" already exists.'
    )
    await expect(item).toHaveAttribute("role", "alert")
    const title = within(item).getByText(
      /Department with name "Engineering and Infrastructure Platform Operations" already exists/
    )
    await expect(title).toHaveClass("wrap-break-word")
    await expect(title).not.toHaveClass("truncate")
    await expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth)
  },
}

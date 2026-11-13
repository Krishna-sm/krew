import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "../button"
import { toast, Toaster } from "./toast"
import { showOne, toasterMeta, visibleToasts, wait } from "./toast.fixtures"

const meta = {
  title: "Components/Toast/Recipes",
  ...toasterMeta,
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

const sendLeave = (outcome: "success" | "error") => {
  const id = toast.loading("Sending leave request…")
  setTimeout(() => {
    if (outcome === "success") toast.success("Leave request sent", { id })
    else
      toast.error("Could not send leave request", {
        id,
        description: "Check your connection and try again.",
        action: { label: "Retry", onClick: () => sendLeave("success") },
      })
  }, 800)
}

export const LeaveRequestSent: Story = {
  render: () => (
    <Button onClick={() => sendLeave("success")}>Send leave request</Button>
  ),
  play: async () => {
    const item = await showOne("Send leave request")
    await expect(item).toHaveTextContent("Loading: Sending leave request…")
    await waitFor(
      () =>
        expect(visibleToasts()[0]).toHaveTextContent(
          "Success: Leave request sent"
        ),
      { timeout: 3000 }
    )
  },
}

export const SendFailedThenRetry: Story = {
  render: () => (
    <Button variant="destructive" onClick={() => sendLeave("error")}>
      Send leave request (offline)
    </Button>
  ),
  play: async () => {
    await showOne("Send leave request (offline)")
    const failed = await waitFor(
      () => {
        const item = visibleToasts().find(
          (t) => t.getAttribute("role") === "alert"
        )
        expect(item).toBeDefined()
        return item!
      },
      { timeout: 3000 }
    )
    await userEvent.click(within(failed).getByRole("button", { name: "Retry" }))
    await waitFor(
      () =>
        expect(visibleToasts()[0]).toHaveTextContent(
          "Success: Leave request sent"
        ),
      { timeout: 3000 }
    )
  },
}

export const UndoWithdraw: Story = {
  render: () => (
    <Button
      variant="secondary"
      onClick={() =>
        toast("Leave request withdrawn", {
          action: {
            label: "Undo",
            onClick: () => toast.success("Leave request restored"),
          },
        })
      }
    >
      Withdraw leave request
    </Button>
  ),
  play: async () => {
    const item = await showOne("Withdraw leave request")
    await userEvent.click(within(item).getByRole("button", { name: "Undo" }))
    await waitFor(() =>
      expect(visibleToasts().map((t) => t.textContent)).toEqual([
        "Success: Leave request restored",
      ])
    )
  },
}

export const OfflineUntilReconnected: Story = {
  render: () => (
    <div className="flex gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toast.warning("You are offline", {
            id: "network",
            description: "Punches are saved on this device and sync later.",
            duration: Infinity,
          })
        }
      >
        Go offline
      </Button>
      <Button onClick={() => toast.success("Back online", { id: "network" })}>
        Reconnect
      </Button>
    </div>
  ),
  play: async () => {
    const offline = await showOne("Go offline")
    await wait(600)
    await expect(offline).not.toHaveAttribute("data-closing")
    await userEvent.click(screen.getByRole("button", { name: "Reconnect" }))
    await waitFor(() =>
      expect(visibleToasts().map((t) => t.textContent)).toEqual([
        "Success: Back online",
      ])
    )
  },
}

export const CopyEmployeeId: Story = {
  render: () => (
    <Button
      variant="secondary"
      onClick={() => {
        toast.info("Copying…", { id: "clipboard" })
        toast.success("Employee ID copied", { id: "clipboard" })
      }}
    >
      Copy employee ID
    </Button>
  ),
  play: async () => {
    await userEvent.click(
      screen.getByRole("button", { name: "Copy employee ID" })
    )
    await waitFor(() => expect(visibleToasts()).toHaveLength(1))
    await expect(visibleToasts()[0]).toHaveTextContent("Employee ID copied")
  },
}

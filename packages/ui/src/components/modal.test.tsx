// @vitest-environment happy-dom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Button } from "./button"
import { Modal, type ModalProps } from "./modal"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  document.body.innerHTML = ""
})

function TestModal(props: Omit<ModalProps, "children">) {
  return (
    <Modal {...props}>
      <Modal.Trigger asChild>
        <Button variant="secondary">Open modal</Button>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Apply for leave</Modal.Title>
          <Modal.Description>Pick your dates.</Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>
        <Modal.Body>
          <input aria-label="Reason" />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary">Cancel</Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

async function render(ui: React.ReactElement) {
  await act(async () => root.render(ui))
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')

async function pressEscape() {
  await act(async () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    )
  })
}

describe("Modal (Web)", () => {
  it("renders only the trigger while closed", () => {
    const html = renderToString(<TestModal />)
    expect(html).toContain("Open modal")
    expect(html).not.toContain("Apply for leave")
  })

  it("merges the trigger into its child with asChild instead of nesting buttons", async () => {
    await render(<TestModal />)
    const buttons = container.querySelectorAll("button")
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.className).toContain("rounded-button")
    expect(buttons[0]?.querySelector("button")).toBeNull()
  })

  it("opens from the trigger as a labelled modal dialog", async () => {
    await render(<TestModal />)
    await act(async () => container.querySelector("button")?.click())

    const el = dialog()
    expect(el).not.toBeNull()
    expect(el?.getAttribute("aria-modal")).toBe("true")

    const title = document.getElementById(
      el?.getAttribute("aria-labelledby") ?? ""
    )
    const description = document.getElementById(
      el?.getAttribute("aria-describedby") ?? ""
    )
    expect(title?.tagName).toBe("H2")
    expect(title?.textContent).toBe("Apply for leave")
    expect(description?.textContent).toBe("Pick your dates.")
  })

  it("styles the surface and backdrop from tokens", async () => {
    await render(<TestModal defaultOpen />)
    expect(dialog()?.className).toContain("bg-surface")
    expect(dialog()?.className).toContain("border-border")
    expect(dialog()?.className).toContain("rounded-sheet")
    expect(
      document.querySelector('[data-testid="modal-backdrop"]')?.className
    ).toContain("bg-overlay/45")
  })

  it("closes on Escape and reports it through onOpenChange", async () => {
    const onOpenChange = vi.fn()
    await render(<TestModal defaultOpen onOpenChange={onOpenChange} />)
    await pressEscape()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("closes from the labelled close button", async () => {
    const onOpenChange = vi.fn()
    await render(<TestModal open onOpenChange={onOpenChange} />)
    const close = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]'
    )
    expect(close).not.toBeNull()
    await act(async () => close?.click())
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("ignores Escape when not dismissible", async () => {
    const onOpenChange = vi.fn()
    await render(
      <TestModal open dismissible={false} onOpenChange={onOpenChange} />
    )
    await pressEscape()
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(dialog()).not.toBeNull()
  })
})

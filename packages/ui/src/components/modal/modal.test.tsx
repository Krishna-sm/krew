// @vitest-environment happy-dom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Button } from "../button"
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

function pointer(type: string, clientY: number, timeStamp: number) {
  const event = new PointerEvent(type, { bubbles: true, clientY, pointerId: 1 })
  Object.defineProperty(event, "timeStamp", { value: timeStamp })
  return event
}

async function drag(distance: number, durationMs: number) {
  const handle = document.querySelector('[data-testid="modal-drag-handle"]')
  await act(async () => {
    handle?.dispatchEvent(pointer("pointerdown", 100, 1000))
    handle?.dispatchEvent(
      pointer("pointermove", 100 + distance / 2, 1000 + durationMs / 2)
    )
    handle?.dispatchEvent(
      pointer("pointerup", 100 + distance, 1000 + durationMs)
    )
  })
}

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

  it("is a bottom sheet below sm and a centered dialog from sm", async () => {
    await render(<TestModal defaultOpen />)
    const classes = dialog()?.className.split(" ")
    expect(classes).toEqual(
      expect.arrayContaining([
        "rounded-t-sheet",
        "max-h-[85dvh]",
        "pb-[env(safe-area-inset-bottom)]",
        "motion-safe:max-sm:data-starting-style:translate-y-full",
        "sm:rounded-sheet",
        "sm:max-w-lg",
        "sm:data-starting-style:scale-[0.98]",
      ])
    )
    expect(dialog()?.parentElement?.className).toContain("items-end")
    expect(dialog()?.parentElement?.className).toContain(
      "sm:place-items-center"
    )

    const handle = document.querySelector('[data-testid="modal-drag-handle"]')
    expect(handle?.getAttribute("aria-hidden")).toBe("true")
    expect(handle?.className).toContain("sm:hidden")
    expect(handle?.firstElementChild?.className).toContain("bg-border")
  })

  it("closes when the sheet is dragged down more than 120px", async () => {
    const onOpenChange = vi.fn()
    await render(<TestModal open onOpenChange={onOpenChange} />)
    await drag(121, 1000)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("closes on a short fast flick down", async () => {
    const onOpenChange = vi.fn()
    await render(<TestModal open onOpenChange={onOpenChange} />)
    await drag(60, 80)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("springs back from a slow drag of 120px or less", async () => {
    const onOpenChange = vi.fn()
    await render(<TestModal open onOpenChange={onOpenChange} />)
    await drag(120, 1000)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(dialog()?.style.transform).toBe("")
  })

  it("ignores a drag when not dismissible", async () => {
    const onOpenChange = vi.fn()
    await render(
      <TestModal open dismissible={false} onOpenChange={onOpenChange} />
    )
    await drag(300, 100)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(dialog()).not.toBeNull()
  })

  it("gives a nested modal its own backdrop over the parent", async () => {
    await render(
      <Modal defaultOpen>
        <Modal.Backdrop />
        <Modal.Content>
          <Modal.Title>Leave request</Modal.Title>
          <Modal defaultOpen>
            <Modal.Backdrop />
            <Modal.Content>
              <Modal.Title>Reject request?</Modal.Title>
            </Modal.Content>
          </Modal>
        </Modal.Content>
      </Modal>
    )
    expect(
      document.querySelectorAll('[data-testid="modal-backdrop"]')
    ).toHaveLength(2)
  })

  it("makes the body keyboard-scrollable only while it overflows", async () => {
    const scrollHeight = vi
      .spyOn(HTMLElement.prototype, "scrollHeight", "get")
      .mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100)
    await render(<TestModal defaultOpen />)
    const body = () => dialog()?.querySelector("input")?.parentElement
    expect(body()?.hasAttribute("tabindex")).toBe(false)

    scrollHeight.mockReturnValue(400)
    await act(async () => body()?.append(document.createElement("div")))
    expect(body()?.getAttribute("tabindex")).toBe("0")
    vi.restoreAllMocks()
  })

  it("wraps long unbroken text inside the popup", async () => {
    await render(<TestModal defaultOpen />)
    expect(dialog()?.className).toContain("wrap-anywhere")
  })
})

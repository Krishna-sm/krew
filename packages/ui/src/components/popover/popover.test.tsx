// @vitest-environment happy-dom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Button } from "../button"
import { Popover, type PopoverRootProps } from "./popover"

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

function TestPopover({
  side = "bottom",
  align = "center",
  sideOffset = 8,
  ...props
}: Omit<PopoverRootProps, "children"> & {
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  sideOffset?: number
}) {
  return (
    <Popover {...props}>
      <Popover.Trigger asChild>
        <Button variant="secondary">Open Popover</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          data-testid="popover-positioner"
        >
          <Popover.Popup data-testid="popover-popup">
            <Popover.Arrow data-testid="popover-arrow" />
            <Popover.Title>Popover Heading</Popover.Title>
            <Popover.Description>
              Detailed information inside the popover.
            </Popover.Description>
            <Popover.CloseButton />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover>
  )
}

async function render(ui: React.ReactElement) {
  await act(async () => root.render(ui))
}

const popup = () =>
  document.querySelector<HTMLElement>('[data-testid="popover-popup"]')

async function pressEscape() {
  await act(async () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    )
  })
}

describe("Popover (Web)", () => {
  it("renders only trigger in SSR while closed", () => {
    const html = renderToString(<TestPopover />)
    expect(html).toContain("Open Popover")
    expect(html).not.toContain("Popover Heading")
  })

  it("merges the trigger into child button with asChild", async () => {
    await render(<TestPopover />)
    const buttons = container.querySelectorAll("button")
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.className).toContain("rounded-button")
    expect(buttons[0]?.textContent).toBe("Open Popover")
  })

  it("opens from the trigger and displays popup with accessible labels", async () => {
    await render(<TestPopover />)
    const trigger = container.querySelector("button")
    expect(trigger).not.toBeNull()
    await act(async () => trigger?.click())

    const el = popup()
    expect(el).not.toBeNull()

    const title = el?.querySelector("h2")
    const description = el?.querySelector("p")
    expect(title?.textContent).toBe("Popover Heading")
    expect(description?.textContent).toBe(
      "Detailed information inside the popover."
    )
  })

  it("styles the popup from design tokens", async () => {
    await render(<TestPopover defaultOpen />)
    const el = popup()
    expect(el?.className).toContain("bg-surface")
    expect(el?.className).toContain("border-border")
    expect(el?.className).toContain("rounded-card")
    expect(el?.className).toContain("shadow-lg")
    expect(el?.className).toContain("text-text")
  })

  it("renders seamless CSS arrow without custom polygon SVG", async () => {
    await render(<TestPopover defaultOpen />)
    const arrow = document.querySelector('[data-testid="popover-arrow"]')
    expect(arrow).not.toBeNull()
    expect(arrow?.className).toContain("bg-surface")
    expect(arrow?.className).toContain("border-border")
    expect(arrow?.className).toContain("rotate-45")
    expect(arrow?.querySelector("svg")).toBeNull()
  })

  it("closes from the close button with aria-label", async () => {
    const onOpenChange = vi.fn()
    await render(<TestPopover open onOpenChange={onOpenChange} />)
    const closeBtn = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]'
    )
    expect(closeBtn).not.toBeNull()
    await act(async () => closeBtn?.click())
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("closes on Escape and fires onOpenChange", async () => {
    const onOpenChange = vi.fn()
    await render(<TestPopover defaultOpen onOpenChange={onOpenChange} />)
    await pressEscape()
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("ignores Escape when dismissible is false", async () => {
    const onOpenChange = vi.fn()
    await render(
      <TestPopover open dismissible={false} onOpenChange={onOpenChange} />
    )
    await pressEscape()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("supports controlled open state", async () => {
    const onOpenChange = vi.fn()
    await render(<TestPopover open={false} onOpenChange={onOpenChange} />)
    expect(popup()).toBeNull()

    await render(<TestPopover open={true} onOpenChange={onOpenChange} />)
    expect(popup()).not.toBeNull()
  })

  it("defaults showPlacement to true and renders placement data attributes and arrow", async () => {
    await render(<TestPopover defaultOpen side="top" align="start" />)
    const positioner = document.querySelector(
      '[data-testid="popover-positioner"]'
    )
    const popupEl = popup()
    const arrow = document.querySelector('[data-testid="popover-arrow"]')

    expect(positioner?.getAttribute("data-placement")).toBe("top-start")
    expect(popupEl?.getAttribute("data-placement")).toBe("top-start")
    expect(arrow).not.toBeNull()
  })

  it("hides placement data attribute and arrow when showPlacement is false", async () => {
    await render(
      <TestPopover defaultOpen showPlacement={false} side="top" align="start" />
    )
    const positioner = document.querySelector(
      '[data-testid="popover-positioner"]'
    )
    const popupEl = popup()
    const arrow = document.querySelector('[data-testid="popover-arrow"]')

    expect(positioner?.getAttribute("data-placement")).toBeNull()
    expect(popupEl?.getAttribute("data-placement")).toBeNull()
    expect(arrow).toBeNull()
  })

  it("supports modal mode with backdrop", async () => {
    await render(
      <Popover modal={true} defaultOpen>
        <Popover.Trigger asChild>
          <Button variant="secondary">Open</Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Backdrop data-testid="popover-backdrop" />
          <Popover.Positioner>
            <Popover.Popup data-testid="popover-popup">
              <Popover.Title>Modal Popover</Popover.Title>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover>
    )

    const backdrop = document.querySelector('[data-testid="popover-backdrop"]')
    expect(backdrop).not.toBeNull()
    expect(backdrop?.className).toContain("bg-overlay/20")
  })
})

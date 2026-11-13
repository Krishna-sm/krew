// @vitest-environment happy-dom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Button } from "../button"
import {
  Tooltip,
  TooltipArrow,
  TooltipPopup,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from "./tooltip"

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

async function render(ui: React.ReactElement) {
  await act(async () => root.render(ui))
}

const popup = () =>
  document.querySelector<HTMLElement>('[role="tooltip"]') ??
  document.querySelector<HTMLElement>("[data-variant]")

async function pressEscape() {
  await act(async () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    )
  })
}

describe("Tooltip (Web)", () => {
  it("renders only trigger in SSR while closed", () => {
    const html = renderToString(
      <Tooltip content="Tooltip details">
        <Button>Hover me</Button>
      </Tooltip>
    )
    expect(html).toContain("Hover me")
    expect(html).not.toContain("Tooltip details")
  })

  it("merges the trigger into child button with asChild", async () => {
    await render(
      <Tooltip content="Tooltip details">
        <Button variant="secondary">Button Trigger</Button>
      </Tooltip>
    )
    const buttons = container.querySelectorAll("button")
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.textContent).toBe("Button Trigger")
  })

  it("renders shorthand tooltip when open is true", async () => {
    await render(
      <Tooltip open content="Helpful information" shortcut="⌘K">
        <Button variant="ghost">Action</Button>
      </Tooltip>
    )

    const el = popup()
    expect(el).not.toBeNull()
    expect(el?.textContent).toContain("Helpful information")
    expect(el?.textContent).toContain("⌘K")
    expect(el?.className).toContain("rounded-button")
    expect(el?.className).toContain("inverse")
    expect(el?.className).not.toContain("rounded-full")
  })

  it("supports compound composition with Tooltip.Provider, Root, Trigger, Portal, Positioner, Popup, and Arrow", async () => {
    await render(
      <TooltipProvider delay={200}>
        <TooltipRoot open>
          <TooltipTrigger asChild>
            <Button variant="primary">Compound trigger</Button>
          </TooltipTrigger>
          <TooltipPortal>
            <TooltipPositioner side="bottom" align="center" sideOffset={8}>
              <TooltipPopup variant="surface" data-testid="compound-popup">
                <span>Detailed popup text</span>
                <TooltipArrow variant="surface" data-testid="compound-arrow" />
              </TooltipPopup>
            </TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>
      </TooltipProvider>
    )

    const el = document.querySelector('[data-testid="compound-popup"]')
    expect(el).not.toBeNull()
    expect(el?.textContent).toContain("Detailed popup text")

    const arrow = document.querySelector('[data-testid="compound-arrow"]')
    expect(arrow).not.toBeNull()
  })

  it("applies surface variant classes appropriately", async () => {
    await render(
      <Tooltip open variant="surface" content="Surface tooltip">
        <Button>Trigger</Button>
      </Tooltip>
    )

    const el = popup()
    expect(el).not.toBeNull()
    expect(el?.getAttribute("data-variant")).toBe("surface")
    expect(el?.className).toContain("bg-surface")
  })

  it("closes on Escape and fires onOpenChange", async () => {
    const onOpenChange = vi.fn()
    await render(
      <Tooltip
        defaultOpen
        onOpenChange={onOpenChange}
        content="Dismissible info"
      >
        <Button>Focusable trigger</Button>
      </Tooltip>
    )

    const trigger = container.querySelector("button")
    await act(async () => {
      trigger?.focus()
    })

    await pressEscape()
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })
})

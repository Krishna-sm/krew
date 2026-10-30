// @vitest-environment happy-dom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Alert } from "./alert"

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
  await act(async () => {
    root.render(ui)
  })
}

const getAlertDialog = () =>
  document.querySelector<HTMLElement>('[role="alertdialog"]')

describe("Alert (Web)", () => {
  it("renders with role='alertdialog' when open=true", async () => {
    const onOpenChange = vi.fn()
    await render(
      <Alert
        open={true}
        onOpenChange={onOpenChange}
        title="Discard changes?"
        description="Your edits will not be saved."
        actions={[
          { children: "Cancel", variant: "secondary" },
          { children: "Discard", variant: "destructive" },
        ]}
      />
    )

    const dialog = getAlertDialog()
    expect(dialog).not.toBeNull()
    expect(dialog?.getAttribute("data-testid")).toBe("alert-root")
    expect(dialog?.textContent).toContain("Discard changes?")
    expect(dialog?.textContent).toContain("Your edits will not be saved.")
    expect(dialog?.textContent).toContain("Cancel")
    expect(dialog?.textContent).toContain("Discard")
  })

  it("does not render dialog content when open=false", async () => {
    await render(
      <Alert
        open={false}
        onOpenChange={vi.fn()}
        title="Hidden Alert"
        description="Should not be visible"
      />
    )

    expect(getAlertDialog()).toBeNull()
  })

  it("renders brand graphic when provided", async () => {
    await render(
      <Alert
        open={true}
        onOpenChange={vi.fn()}
        brand={<span data-testid="custom-brand">BrandIcon</span>}
        title="Branded Alert"
      />
    )

    const brandContainer = document.querySelector('[data-testid="alert-brand"]')
    expect(brandContainer).not.toBeNull()
    expect(brandContainer?.textContent).toContain("BrandIcon")
  })

  it("triggers onPress or onClick when action button is clicked", async () => {
    const handlePress = vi.fn()
    const handleClick = vi.fn()

    await render(
      <Alert
        open={true}
        onOpenChange={vi.fn()}
        title="Action Test"
        actions={[
          {
            children: "Press Me",
            variant: "primary",
            onPress: handlePress,
            "data-testid": "btn-press",
          },
          {
            children: "Click Me",
            variant: "secondary",
            onClick: handleClick,
            "data-testid": "btn-click",
          },
        ]}
      />
    )

    const pressBtn = document.querySelector<HTMLButtonElement>(
      '[data-testid="btn-press"]'
    )
    const clickBtn = document.querySelector<HTMLButtonElement>(
      '[data-testid="btn-click"]'
    )

    expect(pressBtn).not.toBeNull()
    expect(clickBtn).not.toBeNull()

    await act(async () => {
      pressBtn?.click()
    })
    expect(handlePress).toHaveBeenCalledTimes(1)

    await act(async () => {
      clickBtn?.click()
    })
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it("normalizes 'danger' variant to 'destructive' button classes", async () => {
    await render(
      <Alert
        open={true}
        onOpenChange={vi.fn()}
        title="Danger alert"
        actions={[
          {
            children: "Delete Item",
            variant: "danger",
            "data-testid": "danger-btn",
          },
        ]}
      />
    )

    const dangerBtn = document.querySelector<HTMLButtonElement>(
      '[data-testid="danger-btn"]'
    )
    expect(dangerBtn).not.toBeNull()
    expect(dangerBtn?.className).toContain("text-status-rejected")
  })

  it("binds accessible title and description via ARIA attributes", async () => {
    await render(
      <Alert
        open={true}
        onOpenChange={vi.fn()}
        title="Accessible Title"
        description="Accessible Description"
      />
    )

    const dialog = getAlertDialog()
    const labelledBy = dialog?.getAttribute("aria-labelledby")
    const describedBy = dialog?.getAttribute("aria-describedby")

    expect(labelledBy).toBeTruthy()
    expect(describedBy).toBeTruthy()

    const titleEl = document.getElementById(labelledBy!)
    const descEl = document.getElementById(describedBy!)

    expect(titleEl?.textContent).toBe("Accessible Title")
    expect(descEl?.textContent).toBe("Accessible Description")
  })

  it("renders actions without footer or top border", async () => {
    await render(
      <Alert
        open={true}
        onOpenChange={vi.fn()}
        title="No Border Test"
        actions={[{ children: "OK", variant: "primary" }]}
      />
    )

    const actionsContainer = document.querySelector(
      '[data-testid="alert-actions"]'
    )
    expect(actionsContainer).not.toBeNull()
    expect(actionsContainer?.className).not.toContain("border-t")
  })
})

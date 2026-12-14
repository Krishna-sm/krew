// @vitest-environment happy-dom
import { LocalsProvider } from "@krew/locals/client"
import { indigoTheme } from "@krew/ui-shared/themes"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  ThemePreviewModal,
  type ThemePreviewModalProps,
} from "./theme-preview-modal"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function renderModal(props: Partial<ThemePreviewModalProps> = {}) {
  const fullProps: ThemePreviewModalProps = {
    theme: indigoTheme,
    initialMode: "light",
    onOpenChange: vi.fn(),
    onConfirmSwitch: vi.fn(),
    ...props,
  }
  return root.render(
    <LocalsProvider>
      <ThemePreviewModal {...fullProps} />
    </LocalsProvider>
  )
}

function setNumberInputValue(input: HTMLInputElement, nextValue: string) {
  const valueSetter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value"
  )?.set
  valueSetter?.call(input, nextValue)
  input.dispatchEvent(new Event("input", { bubbles: true }))
}

beforeEach(() => {
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  document.body.innerHTML = ""
})

describe("ThemePreviewModal edge cases", () => {
  it("stays closed when theme is null and isCustomMode is false", async () => {
    await act(async () => {
      renderModal({ theme: null, isCustomMode: false })
    })

    expect(
      document.querySelector('[data-testid="theme-switch-alert"]')
    ).toBeNull()
  })

  it("clamps out-of-range and empty RGB channel values before confirming custom theme", async () => {
    const onOpenChange = vi.fn()
    const onConfirmSwitch = vi.fn()
    const onConfirmCustomTheme = vi.fn()

    await act(async () => {
      renderModal({
        theme: null,
        isCustomMode: true,
        customRgb: { r: 20, g: 30, b: 40 },
        onOpenChange,
        onConfirmSwitch,
        onConfirmCustomTheme,
      })
    })

    const nameInput = document.querySelector(
      '[data-testid="theme-custom-input-name"]'
    ) as HTMLInputElement
    const redInput = document.querySelector(
      '[data-testid="theme-custom-input-r"]'
    ) as HTMLInputElement
    const greenInput = document.querySelector(
      '[data-testid="theme-custom-input-g"]'
    ) as HTMLInputElement
    const blueInput = document.querySelector(
      '[data-testid="theme-custom-input-b"]'
    ) as HTMLInputElement

    await act(async () => {
      setNumberInputValue(nameInput, "   ")
    })
    const confirmBtn = document.querySelector(
      '[data-testid="theme-switch-confirm"]'
    ) as HTMLButtonElement
    await act(async () => {
      confirmBtn.click()
    })
    expect(onConfirmCustomTheme).not.toHaveBeenCalled()

    await act(async () => {
      setNumberInputValue(nameInput, "Sunset Coral")
      setNumberInputValue(redInput, "999")
      setNumberInputValue(greenInput, "-15")
      setNumberInputValue(blueInput, "")
    })

    expect(redInput.value).toBe("255")
    expect(greenInput.value).toBe("0")
    expect(blueInput.value).toBe("0")

    await act(async () => {
      confirmBtn.click()
    })

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onConfirmCustomTheme).toHaveBeenCalledWith({
      name: "Sunset Coral",
      r: 255,
      g: 0,
      b: 0,
      tone: "balanced",
    })
    expect(onConfirmSwitch).not.toHaveBeenCalled()
  })

  it("resets preview mode and active tab on reopen and dismisses cleanly on cancel", async () => {
    const onOpenChange = vi.fn()
    const onConfirmSwitch = vi.fn()

    await act(async () => {
      renderModal({
        theme: indigoTheme,
        initialMode: "light",
        onOpenChange,
        onConfirmSwitch,
      })
    })

    const darkPreviewBtn = document.querySelector(
      '[data-testid="theme-preview-mode-dark"]'
    ) as HTMLButtonElement
    const leavesTabBtn = document.querySelector(
      '[data-testid="theme-preview-tab-leaves"]'
    ) as HTMLButtonElement

    await act(async () => {
      darkPreviewBtn.click()
      leavesTabBtn.click()
    })

    const stage = document.querySelector(
      '[data-testid="theme-preview-stage"]'
    ) as HTMLElement
    expect(stage.style.getPropertyValue("--bg").toLowerCase()).toBe(
      indigoTheme.colors.bg.dark.toLowerCase()
    )
    expect(leavesTabBtn.getAttribute("aria-selected")).toBe("true")

    // Close and reopen in light mode -> resets mode and tab to defaults
    await act(async () => {
      renderModal({
        theme: null,
        initialMode: "light",
        onOpenChange,
        onConfirmSwitch,
      })
    })
    await act(async () => {
      renderModal({
        theme: indigoTheme,
        initialMode: "light",
        onOpenChange,
        onConfirmSwitch,
      })
    })

    const reopenedStage = document.querySelector(
      '[data-testid="theme-preview-stage"]'
    ) as HTMLElement
    const homeTabBtn = document.querySelector(
      '[data-testid="theme-preview-tab-home"]'
    ) as HTMLButtonElement
    expect(reopenedStage.style.getPropertyValue("--bg").toLowerCase()).toBe(
      indigoTheme.colors.bg.light.toLowerCase()
    )
    expect(homeTabBtn.getAttribute("aria-selected")).toBe("true")

    const cancelBtn = document.querySelector(
      '[data-testid="theme-switch-cancel"]'
    ) as HTMLButtonElement
    await act(async () => {
      cancelBtn.click()
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onConfirmSwitch).not.toHaveBeenCalled()
  })
})

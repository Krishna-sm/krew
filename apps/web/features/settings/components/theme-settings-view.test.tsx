// @vitest-environment happy-dom
import { LocalsProvider } from "@krew/locals/client"
import { krewGreenTheme, themeFactory } from "@krew/ui-shared/themes"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ThemeSettingsView } from "./theme-settings-view"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

const secondTheme = themeFactory.extend({
  id: "indigo-test",
  label: "Indigo Test",
  description: "Test indigo preset",
  colors: {
    brand: { light: "#4f46e5", dark: "#818cf8" },
  },
})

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

describe("ThemeSettingsView", () => {
  it("renders mode selector, full-card clickable palette options, and miniature token previews", async () => {
    const onSelectTheme = vi.fn()
    const onSelectPreference = vi.fn()

    await act(async () => {
      root.render(
        <LocalsProvider>
          <ThemeSettingsView
            themes={[krewGreenTheme, secondTheme]}
            activeThemeId={krewGreenTheme.id}
            preference="system"
            resolvedMode="light"
            onSelectTheme={onSelectTheme}
            onSelectPreference={onSelectPreference}
          />
        </LocalsProvider>
      )
    })

    const darkBtn = container.querySelector(
      '[data-testid="theme-mode-dark"]'
    ) as HTMLButtonElement
    expect(darkBtn.getAttribute("role")).toBe("radio")
    expect(darkBtn.getAttribute("aria-checked")).toBe("false")

    const systemBtn = container.querySelector(
      '[data-testid="theme-mode-system"]'
    ) as HTMLButtonElement
    expect(systemBtn.getAttribute("aria-checked")).toBe("true")

    await act(async () => {
      darkBtn.click()
    })
    expect(onSelectPreference).toHaveBeenCalledWith("dark")

    const greenRadio = container.querySelector(
      '[data-testid="theme-radio-krew-green"]'
    ) as HTMLElement
    const indigoRadio = container.querySelector(
      '[data-testid="theme-radio-indigo-test"]'
    ) as HTMLElement
    const indigoOption = container.querySelector(
      '[data-testid="theme-option-indigo-test"]'
    ) as HTMLLabelElement

    expect(greenRadio.getAttribute("aria-checked")).toBe("true")
    expect(indigoRadio.getAttribute("aria-checked")).toBe("false")

    const indigoPreview = container.querySelector(
      '[data-testid="theme-mini-preview-indigo-test"]'
    ) as HTMLDivElement
    expect(indigoPreview).not.toBeNull()

    const indigoBrandSwatch = container.querySelector(
      '[data-testid="theme-swatch-indigo-test-brand"]'
    ) as HTMLSpanElement
    expect(indigoBrandSwatch.style.backgroundColor).toBe(
      secondTheme.colors.brand.light
    )

    await act(async () => {
      indigoOption.click()
    })
    expect(onSelectTheme).not.toHaveBeenCalled()

    const switchAlert = document.querySelector(
      '[data-testid="theme-switch-alert"]'
    ) as HTMLElement
    expect(switchAlert).not.toBeNull()
    expect(switchAlert.textContent).toContain("Switch theme?")
    expect(switchAlert.textContent).toContain("Indigo Test")

    const cancelBtn = document.querySelector(
      '[data-testid="theme-switch-cancel"]'
    ) as HTMLButtonElement
    await act(async () => {
      cancelBtn.click()
    })
    expect(onSelectTheme).not.toHaveBeenCalled()
    expect(
      document.querySelector('[data-testid="theme-switch-alert"]')
    ).toBeNull()

    await act(async () => {
      indigoOption.click()
    })
    const confirmBtn = document.querySelector(
      '[data-testid="theme-switch-confirm"]'
    ) as HTMLButtonElement
    await act(async () => {
      confirmBtn.click()
    })
    expect(onSelectTheme).toHaveBeenCalledWith("indigo-test")
    expect(
      document.querySelector('[data-testid="theme-switch-alert"]')
    ).toBeNull()
  })
})

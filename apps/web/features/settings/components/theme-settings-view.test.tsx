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
    const onApplyCustomTheme = vi.fn()

    await act(async () => {
      root.render(
        <LocalsProvider>
          <ThemeSettingsView
            themes={[krewGreenTheme, secondTheme]}
            activeThemeId={krewGreenTheme.id}
            preference="system"
            resolvedMode="light"
            customRgb={{ r: 14, g: 165, b: 233 }}
            onSelectTheme={onSelectTheme}
            onApplyCustomTheme={onApplyCustomTheme}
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
    expect(switchAlert.textContent).toContain("Indigo Test")
    expect(switchAlert.textContent).toContain("Today's Attendance")
    expect(switchAlert.textContent).toContain("Casual Leave")
    expect(
      document.querySelector('[data-testid="theme-preview-tabbar"]')
    ).not.toBeNull()

    const stage = document.querySelector(
      '[data-testid="theme-preview-stage"]'
    ) as HTMLElement
    expect(stage.style.getPropertyValue("--bg")).toBe(
      secondTheme.colors.bg.light
    )

    const darkPreviewBtn = document.querySelector(
      '[data-testid="theme-preview-mode-dark"]'
    ) as HTMLButtonElement
    await act(async () => {
      darkPreviewBtn.click()
    })
    expect(darkPreviewBtn.getAttribute("aria-selected")).toBe("true")
    expect(stage.style.getPropertyValue("--bg")).toBe(
      secondTheme.colors.bg.dark
    )

    const leavesTabBtn = document.querySelector(
      '[data-testid="theme-preview-tab-leaves"]'
    ) as HTMLButtonElement
    await act(async () => {
      leavesTabBtn.click()
    })
    expect(leavesTabBtn.getAttribute("aria-selected")).toBe("true")
    expect(switchAlert.textContent).toContain("12 days left")
    expect(switchAlert.textContent).not.toContain("Punch In")

    const settingsTabBtn = document.querySelector(
      '[data-testid="theme-preview-tab-settings"]'
    ) as HTMLButtonElement
    await act(async () => {
      settingsTabBtn.click()
    })
    expect(settingsTabBtn.getAttribute("aria-selected")).toBe("true")
    expect(switchAlert.textContent).toContain("Notifications")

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

    const customOption = container.querySelector(
      '[data-testid="theme-option-custom"]'
    ) as HTMLLabelElement
    expect(customOption).not.toBeNull()
    expect(customOption.textContent).toContain("Create own theme")

    await act(async () => {
      customOption.click()
    })

    const builder = document.querySelector(
      '[data-testid="theme-custom-builder"]'
    ) as HTMLElement
    expect(builder).not.toBeNull()
    expect(builder.textContent).toContain("Create own theme")

    const warmTone = document.querySelector(
      '[data-testid="theme-custom-tone-warm"]'
    ) as HTMLButtonElement
    await act(async () => {
      warmTone.click()
    })
    expect(warmTone.getAttribute("aria-selected")).toBe("true")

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
    const valueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )?.set
    await act(async () => {
      valueSetter?.call(nameInput, "Coral Dawn")
      nameInput.dispatchEvent(new Event("input", { bubbles: true }))
      valueSetter?.call(redInput, "200")
      redInput.dispatchEvent(new Event("input", { bubbles: true }))
      valueSetter?.call(greenInput, "80")
      greenInput.dispatchEvent(new Event("input", { bubbles: true }))
      valueSetter?.call(blueInput, "40")
      blueInput.dispatchEvent(new Event("input", { bubbles: true }))
    })

    const customConfirmBtn = document.querySelector(
      '[data-testid="theme-switch-confirm"]'
    ) as HTMLButtonElement
    await act(async () => {
      customConfirmBtn.click()
    })
    expect(onApplyCustomTheme).toHaveBeenCalledWith({
      name: "Coral Dawn",
      r: 200,
      g: 80,
      b: 40,
      tone: "warm",
    })
  })

  it("renders saved custom themes, selects through preview, and invokes delete callback", async () => {
    const onSelectTheme = vi.fn()
    const onSelectSavedCustomTheme = vi.fn()
    const onDeleteCustomTheme = vi.fn()

    const savedThemes = [
      {
        id: "11111111-1111-4111-8111-111111111111",
        name: "Sunset Coral",
        r: 234,
        g: 88,
        b: 12,
        tone: "warm" as const,
        createdAt: "2026-12-14T00:00:00.000Z",
        updatedAt: "2026-12-14T00:00:00.000Z",
      },
    ]

    await act(async () => {
      root.render(
        <LocalsProvider>
          <ThemeSettingsView
            themes={[krewGreenTheme, secondTheme]}
            activeThemeId={krewGreenTheme.id}
            activeCustomThemeId={null}
            savedCustomThemes={savedThemes}
            preference="light"
            resolvedMode="light"
            onSelectTheme={onSelectTheme}
            onSelectSavedCustomTheme={onSelectSavedCustomTheme}
            onDeleteCustomTheme={onDeleteCustomTheme}
            onSelectPreference={vi.fn()}
          />
        </LocalsProvider>
      )
    })

    expect(
      container.querySelector('[data-testid="theme-saved-custom-section"]')
    ).not.toBeNull()

    const savedOption = container.querySelector(
      `[data-testid="theme-option-custom-${savedThemes[0]!.id}"]`
    ) as HTMLLabelElement
    await act(async () => {
      savedOption.click()
    })
    const confirmBtn = document.querySelector(
      '[data-testid="theme-switch-confirm"]'
    ) as HTMLButtonElement
    await act(async () => {
      confirmBtn.click()
    })
    expect(onSelectSavedCustomTheme).toHaveBeenCalledWith(savedThemes[0]!.id)

    const deleteBtn = container.querySelector(
      `[data-testid="theme-custom-delete-${savedThemes[0]!.id}"]`
    ) as HTMLButtonElement
    await act(async () => {
      deleteBtn.click()
    })
    expect(onDeleteCustomTheme).toHaveBeenCalledWith(savedThemes[0]!.id)
  })
})

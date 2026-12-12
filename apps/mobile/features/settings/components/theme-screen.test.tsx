import { krewGreenTheme, themeFactory } from "@krew/ui-shared/themes"
import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ThemeScreen } from "./theme-screen"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  onCheckedChange?: (checked: boolean) => void
  checked?: boolean
  selected?: boolean
  accessibilityRole?: string
  accessibilityState?: { checked?: boolean }
  style?: unknown
}

type TestElement = React.ReactElement<TestProps>

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

const setPreviewChecked = vi.fn()

function findByTestID(
  node: React.ReactNode,
  testID: string
): TestElement | undefined {
  if (!React.isValidElement<TestProps>(node)) return undefined
  if (node.props.testID === testID) return node
  if (
    typeof node.type === "function" &&
    (node.type as { name?: string }).name === "ThemeSwatchStrip"
  ) {
    const rendered = (node.type as (props: TestProps) => React.ReactNode)(
      node.props
    )
    const found = findByTestID(rendered, testID)
    if (found) return found
  }
  for (const child of React.Children.toArray(node.props.children)) {
    const found = findByTestID(child, testID)
    if (found) return found
  }
  return undefined
}

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

const secondTheme = themeFactory.extend({
  id: "indigo-test",
  label: "Indigo Test",
  description: "Test secondary theme",
  colors: {
    brand: { light: "#4f46e5", dark: "#818cf8" },
  },
})

describe("ThemeScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    if (internals) {
      internals.H = {
        useState: <T,>(init: T) => [
          typeof init === "function" ? (init as () => T)() : init,
          setPreviewChecked,
        ],
        useMemo: <T,>(fn: () => T) => fn(),
        useCallback: <T,>(fn: T) => fn,
        useContext: () => null,
      }
    }
  })

  afterEach(() => {
    if (internals) internals.H = null
  })

  it("renders preview card, mode selector, and theme palette options with swatches", () => {
    const onBack = vi.fn()
    const onSelectTheme = vi.fn()
    const onSelectPreference = vi.fn()

    const element = ThemeScreen({
      themes: [krewGreenTheme, secondTheme],
      activeThemeId: krewGreenTheme.id,
      preference: "system",
      resolvedMode: "light",
      onSelectTheme,
      onSelectPreference,
      onBack,
    }) as TestElement

    expect(element.props.testID).toBe("theme-screen")

    const backButton = findByTestID(element, "theme-back-button")
    expect(backButton).toBeDefined()
    backButton?.props.onPress?.()
    expect(onBack).toHaveBeenCalledTimes(1)

    expect(findByTestID(element, "theme-preview-card")).toBeDefined()
    expect(findByTestID(element, "theme-preview-badge")).toBeDefined()

    const previewSwitch = findByTestID(element, "theme-preview-switch")
    expect(previewSwitch?.props.checked).toBe(true)
    previewSwitch?.props.onCheckedChange?.(false)
    expect(setPreviewChecked).toHaveBeenCalledWith(false)

    const previewButton = findByTestID(element, "theme-preview-button")
    previewButton?.props.onPress?.()
    expect(setPreviewChecked).toHaveBeenCalledTimes(2)

    const darkModeBtn = findByTestID(element, "theme-mode-dark")
    expect(darkModeBtn?.props.accessibilityRole).toBe("radio")
    expect(darkModeBtn?.props.accessibilityState?.checked).toBe(false)
    darkModeBtn?.props.onPress?.()
    expect(onSelectPreference).toHaveBeenCalledWith("dark")

    const systemModeBtn = findByTestID(element, "theme-mode-system")
    expect(systemModeBtn?.props.accessibilityState?.checked).toBe(true)

    const greenOption = findByTestID(element, "theme-option-krew-green")
    const indigoOption = findByTestID(element, "theme-option-indigo-test")
    expect(greenOption?.props.accessibilityState?.checked).toBe(true)
    expect(indigoOption?.props.accessibilityState?.checked).toBe(false)

    expect(
      findByTestID(element, "theme-radio-krew-green")?.props.selected
    ).toBe(true)
    expect(
      findByTestID(element, "theme-radio-indigo-test")?.props.selected
    ).toBe(false)

    const indigoBrandSwatch = findByTestID(
      element,
      "theme-swatch-indigo-test-brand"
    )
    expect(indigoBrandSwatch?.props.style).toEqual({
      backgroundColor: secondTheme.colors.brand.light,
    })

    indigoOption?.props.onPress?.()
    expect(onSelectTheme).toHaveBeenCalledWith("indigo-test")
  })
})

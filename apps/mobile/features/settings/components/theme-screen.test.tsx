import { krewGreenTheme, themeFactory } from "@krew/ui-shared/themes"
import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ThemeScreen } from "./theme-screen"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  onOpenChange?: (open: boolean) => void
  open?: boolean
  title?: string
  description?: string
  actions?: Array<{
    testID?: string
    onPress?: () => void
    children?: React.ReactNode
  }>
  selected?: boolean
  padding?: string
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
    t: (key: string, params?: Record<string, string>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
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

let pendingThemeId: string | null = null

describe("ThemeScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    pendingThemeId = null
    if (internals) {
      internals.H = {
        useState: (init: unknown) => [
          pendingThemeId ?? init,
          (next: string | null) => {
            pendingThemeId = next
          },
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

  it("renders mode selector and asks for confirmation before switching theme", () => {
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

    expect(findByTestID(element, "theme-preview-card")).toBeUndefined()

    const darkModeBtn = findByTestID(element, "theme-mode-dark")
    expect(darkModeBtn?.props.accessibilityRole).toBe("radio")
    expect(darkModeBtn?.props.accessibilityState?.checked).toBe(false)
    darkModeBtn?.props.onPress?.()
    expect(onSelectPreference).toHaveBeenCalledWith("dark")

    const systemModeBtn = findByTestID(element, "theme-mode-system")
    expect(systemModeBtn?.props.accessibilityState?.checked).toBe(true)

    const paletteCard = findByTestID(element, "theme-palette-card")
    expect(paletteCard?.props.padding).toBe("none")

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

    greenOption?.props.onPress?.()
    expect(pendingThemeId).toBeNull()
    expect(onSelectTheme).not.toHaveBeenCalled()

    const initialAlert = findByTestID(element, "theme-switch-alert")
    expect(initialAlert?.props.open).toBe(false)

    indigoOption?.props.onPress?.()
    expect(pendingThemeId).toBe("indigo-test")
    expect(onSelectTheme).not.toHaveBeenCalled()

    const confirmingElement = ThemeScreen({
      themes: [krewGreenTheme, secondTheme],
      activeThemeId: krewGreenTheme.id,
      preference: "system",
      resolvedMode: "light",
      onSelectTheme,
      onSelectPreference,
      onBack,
    }) as TestElement

    const alert = findByTestID(confirmingElement, "theme-switch-alert")
    expect(alert?.props.open).toBe(true)
    expect(alert?.props.title).toBe("common.theme.switchConfirmTitle")
    expect(alert?.props.description).toBe(
      'common.theme.switchConfirmDescription {"theme":"Indigo Test"}'
    )

    alert?.props.actions
      ?.find((action) => action.testID === "theme-switch-cancel")
      ?.onPress?.()
    expect(pendingThemeId).toBeNull()
    expect(onSelectTheme).not.toHaveBeenCalled()

    indigoOption?.props.onPress?.()
    expect(pendingThemeId).toBe("indigo-test")

    alert?.props.actions
      ?.find((action) => action.testID === "theme-switch-confirm")
      ?.onPress?.()
    expect(pendingThemeId).toBeNull()
    expect(onSelectTheme).toHaveBeenCalledWith("indigo-test")
  })
})

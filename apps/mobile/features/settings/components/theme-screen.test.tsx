import type { RgbColor, ThemeMode } from "@krew/ui-shared/themes"
import {
  CUSTOM_THEME_ID,
  krewGreenTheme,
  themeFactory,
} from "@krew/ui-shared/themes"
import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ThemePreviewSheet } from "./theme-preview-sheet"
import { ThemeScreen } from "./theme-screen"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  onChangeText?: (text: string) => void
  onOpenChange?: (open: boolean) => void
  onConfirmSwitch?: (themeId: string) => void
  onConfirmCustomTheme?: (rgb: RgbColor) => void
  theme?: unknown
  isCustomMode?: boolean
  customRgb?: RgbColor
  initialMode?: ThemeMode
  selected?: boolean
  accessibilityRole?: string
  accessibilityState?: { checked?: boolean; selected?: boolean }
  style?: unknown
}

type TestElement = React.ReactElement<TestProps>

const EXPANDABLE_COMPONENTS = new Set([
  "ThemePresetCard",
  "DualToneThemeDisc",
  "ModeSpecimenThumbnail",
  "ThemeSwatchStrip",
])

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
    EXPANDABLE_COMPONENTS.has((node.type as { name?: string }).name ?? "")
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

vi.mock("nativewind", () => ({
  vars: (map: Record<string, string>) => map,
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
let previewMode: ThemeMode = "light"
let previewTab = "home"
let draftRgb: RgbColor = { r: 14, g: 165, b: 233 }
let customTone = "balanced"
let draftName = "Custom 1"

describe("ThemeScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    pendingThemeId = null
    previewMode = "light"
    previewTab = "home"
    draftRgb = { r: 14, g: 165, b: 233 }
    customTone = "balanced"
    draftName = "Custom 1"
    if (internals) {
      internals.H = {
        useState: (init: unknown) => {
          if (init === null) {
            return [
              pendingThemeId,
              (next: string | null) => {
                pendingThemeId = next
              },
            ]
          }
          if (init === "light" || init === "dark") {
            return [
              previewMode,
              (next: ThemeMode) => {
                previewMode = next
              },
            ]
          }
          if (init === "home") {
            return [
              previewTab,
              (next: string) => {
                previewTab = next
              },
            ]
          }
          if (init === "balanced") {
            return [
              customTone,
              (next: string) => {
                customTone = next
              },
            ]
          }
          if (typeof init === "string" && init.startsWith("Custom ")) {
            return [
              draftName,
              (next: string) => {
                draftName = next
              },
            ]
          }
          if (typeof init === "object" && init !== null && "r" in init) {
            return [
              draftRgb,
              (next: RgbColor | ((prev: RgbColor) => RgbColor)) => {
                draftRgb = typeof next === "function" ? next(draftRgb) : next
              },
            ]
          }
          return [init, vi.fn()]
        },
        useEffect: () => {},
        useMemo: <T,>(fn: () => T) => fn(),
        useCallback: <T,>(fn: T) => fn,
        useContext: () => null,
      }
    }
  })

  afterEach(() => {
    if (internals) internals.H = null
  })

  it("renders animated mini-card gallery and opens WhatsApp-style preview sheet before switching", () => {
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

    const darkModeBtn = findByTestID(element, "theme-mode-dark")
    expect(darkModeBtn?.props.accessibilityRole).toBe("radio")
    expect(darkModeBtn?.props.accessibilityState?.checked).toBe(false)
    darkModeBtn?.props.onPress?.()
    expect(onSelectPreference).toHaveBeenCalledWith("dark")

    const systemModeBtn = findByTestID(element, "theme-mode-system")
    expect(systemModeBtn?.props.accessibilityState?.checked).toBe(true)

    expect(findByTestID(element, "theme-palette-card")).toBeDefined()
    expect(findByTestID(element, "theme-mini-preview-krew-green")).toBeDefined()
    expect(
      findByTestID(element, "theme-mini-preview-indigo-test")
    ).toBeDefined()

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

    indigoOption?.props.onPress?.()
    expect(pendingThemeId).toBe("indigo-test")
    expect(onSelectTheme).not.toHaveBeenCalled()

    const onOpenChange = vi.fn((open: boolean) => {
      if (!open) pendingThemeId = null
    })
    const sheetElement = ThemePreviewSheet({
      theme: secondTheme,
      initialMode: "light",
      onOpenChange,
      onConfirmSwitch: (nextId) => {
        pendingThemeId = null
        onSelectTheme(nextId)
      },
      testID: "theme-switch-alert",
    }) as TestElement

    expect(findByTestID(sheetElement, "theme-switch-alert")).toBeDefined()
    expect(findByTestID(sheetElement, "theme-preview-stage")).toBeDefined()
    expect(findByTestID(sheetElement, "theme-preview-tabbar")).toBeDefined()

    findByTestID(sheetElement, "theme-preview-mode-dark")?.props.onPress?.()
    expect(previewMode).toBe("dark")

    findByTestID(sheetElement, "theme-preview-tab-leaves")?.props.onPress?.()
    expect(previewTab).toBe("leaves")

    findByTestID(sheetElement, "theme-switch-cancel")?.props.onPress?.()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(pendingThemeId).toBeNull()
    expect(onSelectTheme).not.toHaveBeenCalled()

    indigoOption?.props.onPress?.()
    expect(pendingThemeId).toBe("indigo-test")

    findByTestID(sheetElement, "theme-switch-confirm")?.props.onPress?.()
    expect(pendingThemeId).toBeNull()
    expect(onSelectTheme).toHaveBeenCalledWith("indigo-test")

    const customOption = findByTestID(element, "theme-option-custom")
    expect(customOption).toBeDefined()
    customOption?.props.onPress?.()
    expect(pendingThemeId).toBe(CUSTOM_THEME_ID)

    const onConfirmCustomTheme = vi.fn()
    const renderCustomSheet = () =>
      ThemePreviewSheet({
        theme: null,
        isCustomMode: true,
        customRgb: { r: 14, g: 165, b: 233 },
        initialMode: "light",
        onOpenChange,
        onConfirmSwitch: vi.fn(),
        onConfirmCustomTheme,
        testID: "theme-switch-alert",
      }) as TestElement

    const customSheet = renderCustomSheet()
    expect(findByTestID(customSheet, "theme-custom-builder")).toBeDefined()
    findByTestID(customSheet, "theme-custom-tone-warm")?.props.onPress?.()
    expect(customTone).toBe("warm")

    findByTestID(customSheet, "theme-custom-input-name")?.props.onChangeText?.(
      "Warm Sunset"
    )
    findByTestID(customSheet, "theme-custom-input-r")?.props.onChangeText?.(
      "215"
    )
    expect(draftRgb.r).toBe(215)

    findByTestID(customSheet, "theme-custom-generate")?.props.onPress?.()
    const updatedSheet = renderCustomSheet()

    findByTestID(updatedSheet, "theme-switch-confirm")?.props.onPress?.()
    expect(onConfirmCustomTheme).toHaveBeenCalledWith({
      name: "Warm Sunset",
      ...draftRgb,
      tone: customTone,
    })
  })

  it("renders saved custom themes section with selection and delete actions", () => {
    const onDeleteCustomTheme = vi.fn()
    const saved = [
      {
        id: "11111111-1111-4111-8111-111111111111",
        name: "Ocean Breeze",
        r: 14,
        g: 165,
        b: 233,
        tone: "cool" as const,
        createdAt: "2026-12-14T00:00:00.000Z",
        updatedAt: "2026-12-14T00:00:00.000Z",
      },
    ]

    const element = ThemeScreen({
      themes: [krewGreenTheme, secondTheme],
      activeThemeId: CUSTOM_THEME_ID,
      activeCustomThemeId: saved[0]!.id,
      savedCustomThemes: saved,
      preference: "light",
      resolvedMode: "light",
      onSelectTheme: vi.fn(),
      onSelectSavedCustomTheme: vi.fn(),
      onDeleteCustomTheme,
      onSelectPreference: vi.fn(),
    }) as TestElement

    expect(findByTestID(element, "theme-saved-custom-section")).toBeDefined()
    const savedCard = findByTestID(
      element,
      `theme-option-custom-${saved[0]!.id}`
    )
    expect(savedCard?.props.accessibilityState?.checked).toBe(true)

    findByTestID(
      element,
      `theme-custom-delete-${saved[0]!.id}`
    )?.props.onPress?.()
    expect(onDeleteCustomTheme).toHaveBeenCalledWith(saved[0]!.id)
  })
})

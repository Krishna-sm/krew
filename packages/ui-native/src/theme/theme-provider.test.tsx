import {
  airbnbTheme,
  DEFAULT_THEME_ID,
  goibiboTheme,
  indigoTheme,
  krewGreenTheme,
  oceanTheme,
  themeFactory,
  violetTheme,
} from "@krew/ui-shared/themes"
import * as React from "react"
import { Platform } from "react-native"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Button } from "../components/button"
import { Icon } from "../components/icon"
import { Skeleton } from "../components/skeleton"
import { Switch } from "../components/switch"
import { ThemeProvider, useTheme, useThemeColors } from "./theme-provider"

let mockScheme: "light" | "dark" = "light"

vi.mock("react-native", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-native")>()
  return {
    ...actual,
    useColorScheme: () => mockScheme,
  }
})

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

const customTheme = themeFactory.extend({
  id: "custom-indigo",
  label: "Custom Indigo",
  description: "Test indigo override",
  colors: {
    brand: { light: "#4338ca", dark: "#818cf8" },
    "brand-text": { light: "#3730a3", dark: "#a5b4fc" },
    "brand-strong": { light: "#312e81", dark: "#6366f1" },
    "brand-soft": { light: "#eef2ff", dark: "#1e1b4b" },
    bg: { light: "#f8fafc", dark: "#0f172a" },
    surface: { light: "#ffffff", dark: "#1e293b" },
    "text-muted": { light: "#475569", dark: "#94a3b8" },
    border: { light: "#e2e8f0", dark: "#334155" },
  },
  krewMark: {
    dot: "#4338ca",
  },
})

function renderTree(
  node: React.ReactNode,
  contextMap = new Map<unknown, unknown>()
): React.ReactNode {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: <T,>(init: T) => [
        typeof init === "function" ? (init as () => T)() : init,
        vi.fn(),
      ],
      useEffect: vi.fn(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: (ctx: unknown) =>
        contextMap.has(ctx) ? contextMap.get(ctx) : null,
    }
  }

  if (Array.isArray(node)) {
    return node.map((child) => renderTree(child, contextMap))
  }
  if (!React.isValidElement(node)) {
    return node
  }

  const element = node as React.ReactElement<Record<string, unknown>>

  if (
    typeof element.type === "object" &&
    element.type !== null &&
    "Provider" in element.type
  ) {
    const nextMap = new Map(contextMap)
    nextMap.set(element.type, element.props.value)
    return renderTree(element.props.children as React.ReactNode, nextMap)
  }

  if (typeof element.type === "function") {
    const fn = element.type as (
      props: Record<string, unknown>
    ) => React.ReactNode
    return renderTree(fn(element.props), contextMap)
  }

  const children = element.props.children as React.ReactNode
  return React.cloneElement(
    element,
    undefined,
    ...React.Children.toArray(children).map((child) =>
      renderTree(child, contextMap)
    )
  )
}

beforeEach(() => {
  mockScheme = "light"
})

afterEach(() => {
  if (internals) internals.H = null
  vi.restoreAllMocks()
})

describe("ThemeProvider & hooks", () => {
  it("falls back safely to krew-green and system color scheme outside ThemeProvider", () => {
    mockScheme = "light"
    expect(useTheme().themeId).toBe(DEFAULT_THEME_ID)
    expect(useTheme().mode).toBe("light")
    expect(useThemeColors().brand).toBe(krewGreenTheme.colors.brand.light)

    mockScheme = "dark"
    expect(useTheme().mode).toBe("dark")
    expect(useThemeColors().brand).toBe(krewGreenTheme.colors.brand.dark)
  })

  it("resolves active custom theme colors inside ThemeProvider", () => {
    let capturedThemeId = ""
    let capturedMode = ""
    let capturedBrand = ""
    let capturedMarkDot = ""

    function Probe() {
      const { themeId, mode, colors, krewMark } = useTheme()
      capturedThemeId = themeId
      capturedMode = mode
      capturedBrand = colors.brand
      capturedMarkDot = krewMark.dot
      return null
    }

    renderTree(
      <ThemeProvider theme={customTheme} mode="dark">
        <Probe />
      </ThemeProvider>
    )

    expect(capturedThemeId).toBe("custom-indigo")
    expect(capturedMode).toBe("dark")
    expect(capturedBrand).toBe(customTheme.colors.brand.dark)
    expect(capturedMarkDot).toBe("#4338ca")
  })

  it("falls back to krew-green when an unknown themeId is provided", () => {
    let capturedId = ""
    function Probe() {
      capturedId = useTheme().themeId
      return null
    }

    renderTree(
      <ThemeProvider themeId="non-existent-theme" mode="light">
        <Probe />
      </ThemeProvider>
    )

    expect(capturedId).toBe(DEFAULT_THEME_ID)
  })

  it.each([
    ["indigo", indigoTheme],
    ["goibibo", goibiboTheme],
    ["airbnb", airbnbTheme],
    ["ocean", oceanTheme],
    ["violet", violetTheme],
  ] as const)("resolves registered %s theme by themeId", (targetId, preset) => {
    let capturedId = ""
    let capturedBrand = ""
    let capturedBg = ""
    function Probe() {
      const theme = useTheme()
      capturedId = theme.themeId
      capturedBrand = theme.colors.brand
      capturedBg = theme.colors.bg
      return null
    }

    renderTree(
      <ThemeProvider themeId={targetId} mode="light">
        <Probe />
      </ThemeProvider>
    )

    expect(capturedId).toBe(targetId)
    expect(capturedBrand).toBe(preset.colors.brand.light)
    expect(capturedBg).toBe(preset.colors.bg.light)
  })

  it("resolves JS colors in Icon, Button, Switch, and Skeleton from ThemeProvider", () => {
    const originalOS = Platform.OS
    ;(Platform as { OS: string }).OS = "ios"

    try {
      const tree = renderTree(
        <ThemeProvider theme={customTheme} mode="dark">
          <Icon name="House" color="brand-text" testID="themed-icon" />
          <Button loading variant="secondary" testID="themed-button">
            Save
          </Button>
          <Switch checked testID="themed-switch" />
          <Skeleton testID="themed-skeleton" />
        </ThemeProvider>
      ) as React.ReactElement[]

      const [iconEl, buttonEl, switchEl, skeletonEl] = tree as [
        React.ReactElement<{ color?: string }>,
        React.ReactElement<{ children?: React.ReactNode }>,
        React.ReactElement<{ trackColor?: { false: string; true: string } }>,
        React.ReactElement<{ style?: Array<{ backgroundColor?: string }> }>,
      ]
      expect(iconEl?.props.color).toBe(customTheme.colors["brand-text"].dark)

      const spinner = React.Children.toArray(buttonEl?.props.children).find(
        (child): child is React.ReactElement<{ color?: string }> =>
          React.isValidElement(child) &&
          (child.props as { testID?: string }).testID === "button-spinner"
      )
      expect(spinner?.props.color).toBe(customTheme.colors["text-muted"].dark)

      expect(switchEl?.props.trackColor).toEqual({
        false: customTheme.colors.border.dark,
        true: customTheme.colors["brand-strong"].dark,
      })

      expect(skeletonEl?.props.style?.[0]?.backgroundColor).toBe(
        customTheme.colors.surface.dark
      )
    } finally {
      ;(Platform as { OS: string }).OS = originalOS
    }
  })
})

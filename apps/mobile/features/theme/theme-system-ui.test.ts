import {
  DEFAULT_THEME_ID,
  resolveThemeColors,
  type ThemeMode,
} from "@krew/ui-shared/themes"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const setBackgroundColorAsync = vi.fn(async (_color: string) => {})
const mockThemeState: { themeId: string; mode: ThemeMode } = {
  themeId: DEFAULT_THEME_ID,
  mode: "light",
}

vi.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: (color: string) => setBackgroundColorAsync(color),
}))

vi.mock("expo-status-bar", () => ({
  StatusBar: (props: Record<string, unknown>) =>
    React.createElement("StatusBar", props),
}))

vi.mock("@krew/ui-native/theme", () => ({
  useTheme: () => ({
    themeId: mockThemeState.themeId,
    mode: mockThemeState.mode,
    colors: resolveThemeColors(mockThemeState.themeId, mockThemeState.mode),
  }),
}))

const { ThemeSystemUI } = await import("./components/theme-system-ui")

function renderWithEffectTracker() {
  const internals = (
    React as unknown as {
      __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
        H?: Record<string, unknown> | null
      }
    }
  ).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

  let prevDeps: readonly unknown[] | undefined

  return () => {
    const pendingEffects: (() => void)[] = []
    const prevDispatcher = internals?.H ?? null
    if (internals) {
      internals.H = {
        useEffect: (fn: () => void, deps?: readonly unknown[]) => {
          const changed =
            !prevDeps ||
            !deps ||
            deps.length !== prevDeps.length ||
            deps.some((dep, index) => !Object.is(dep, prevDeps?.[index]))
          if (changed) {
            prevDeps = deps ? [...deps] : undefined
            pendingEffects.push(fn)
          }
        },
      }
    }

    try {
      const element = ThemeSystemUI()
      for (const effect of pendingEffects) {
        effect()
      }
      return element
    } finally {
      if (internals) {
        internals.H = prevDispatcher
      }
    }
  }
}

describe("ThemeSystemUI", () => {
  beforeEach(() => {
    setBackgroundColorAsync.mockClear()
    mockThemeState.themeId = DEFAULT_THEME_ID
    mockThemeState.mode = "light"
  })

  it.each([
    ["krew-green", "light", "dark"],
    ["krew-green", "dark", "light"],
    ["indigo", "light", "dark"],
    ["indigo", "dark", "light"],
    ["goibibo", "light", "dark"],
    ["goibibo", "dark", "light"],
    ["airbnb", "dark", "light"],
    ["ocean", "light", "dark"],
    ["violet", "dark", "light"],
  ] as const)(
    "syncs SystemUI background and animated StatusBar style for %s in %s mode",
    (themeId, mode, expectedStatusBarStyle) => {
      mockThemeState.themeId = themeId
      mockThemeState.mode = mode

      const render = renderWithEffectTracker()
      const element = render() as React.ReactElement<{
        style?: string
        animated?: boolean
      }>

      expect(element.props.style).toBe(expectedStatusBarStyle)
      expect(element.props.animated).toBe(true)
      expect(setBackgroundColorAsync).toHaveBeenCalledTimes(1)
      expect(setBackgroundColorAsync).toHaveBeenCalledWith(
        resolveThemeColors(themeId, mode).bg
      )
    }
  )

  it("updates SystemUI only when resolved bg color changes across renders", () => {
    const render = renderWithEffectTracker()

    render()
    render()
    expect(setBackgroundColorAsync).toHaveBeenCalledTimes(1)

    mockThemeState.themeId = "indigo"
    mockThemeState.mode = "dark"
    render()
    expect(setBackgroundColorAsync).toHaveBeenCalledTimes(2)
    expect(setBackgroundColorAsync).toHaveBeenLastCalledWith(
      resolveThemeColors("indigo", "dark").bg
    )
  })
})

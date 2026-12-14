import { useTheme, useThemeColors } from "@krew/ui-native/theme"
import {
  CUSTOM_THEME_ID,
  createCustomThemeFromRgb,
  DEFAULT_THEME_ID,
  resolveThemeColors,
  THEME_REGISTRY,
  toNativeRgbVarMap,
} from "@krew/ui-shared/themes"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const storage = new Map<string, string>()
const setColorScheme = vi.fn()
let mockSystemScheme: "light" | "dark" = "light"

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: async (key: string) => storage.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      storage.set(key, value)
    },
    removeItem: async (key: string) => {
      storage.delete(key)
    },
  },
}))

vi.mock("nativewind", () => ({
  colorScheme: { set: (value: string) => setColorScheme(value) },
  vars: (value: Record<string, string>) => value,
}))

vi.mock("react-native", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-native")>()
  return {
    ...actual,
    useColorScheme: () => mockSystemScheme,
  }
})

vi.mock("expo-router", () => ({
  DefaultTheme: { dark: false, colors: { notification: "red" } },
  DarkTheme: { dark: true, colors: { notification: "red" } },
  ThemeProvider: ({
    value,
    children,
  }: {
    value: unknown
    children: React.ReactNode
  }) =>
    React.createElement(
      "ExpoRouterThemeProvider",
      {
        testID: "expo-router-theme-provider",
        value,
      },
      children
    ),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

const { MobileThemeProvider, useAppTheme } =
  await import("./mobile-theme-provider")
const { NavigationThemeProvider } = await import("./navigation-theme-provider")
const {
  THEME_CUSTOM_RGB_STORAGE_KEY,
  THEME_NAME_STORAGE_KEY,
  THEME_PREFERENCE_STORAGE_KEY,
} = await import("../theme-preference")
const { ThemeScreen } = await import("../../settings/components/theme-screen")

interface HookRecord {
  states: unknown[]
  refs: { current: unknown }[]
  memos: { value: unknown; deps?: readonly unknown[] }[]
  effects: { deps?: readonly unknown[]; hasDeps: boolean }[]
}

interface MountedTree {
  render: () => React.ReactNode
  getTree: () => React.ReactNode
  findByTestID: (
    testID: string
  ) => React.ReactElement<Record<string, unknown>> | undefined
  flushAsyncEffects: () => Promise<void>
}

function areDepsEqual(
  prev: readonly unknown[] | undefined,
  next: readonly unknown[] | undefined
) {
  if (!prev || !next || prev.length !== next.length) return false
  return prev.every((item, index) => Object.is(item, next[index]))
}

function mountWithHooks(buildRoot: () => React.ReactNode): MountedTree {
  const internals = (
    React as unknown as {
      __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
        H?: Record<string, unknown> | null
      }
    }
  ).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

  const hookStateByKey = new Map<string, HookRecord>()
  const pendingEffects: (() => void)[] = []
  let latestTree: React.ReactNode = null

  function renderNode(
    node: React.ReactNode,
    path: string,
    contextMap: Map<unknown, unknown>
  ): React.ReactNode {
    if (Array.isArray(node)) {
      return node.map((child, index) =>
        renderNode(child, `${path}.${index}`, contextMap)
      )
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
      const nextContext = new Map(contextMap)
      nextContext.set(element.type, element.props.value)
      return React.cloneElement(
        element,
        undefined,
        renderNode(
          element.props.children as React.ReactNode,
          `${path}.provider`,
          nextContext
        )
      )
    }

    if (typeof element.type === "function") {
      let record = hookStateByKey.get(path)
      if (!record) {
        record = { states: [], refs: [], memos: [], effects: [] }
        hookStateByKey.set(path, record)
      }

      let stateIdx = 0
      let refIdx = 0
      let memoIdx = 0
      let effectIdx = 0

      if (internals) {
        internals.H = {
          useState: <T,>(initial: T | (() => T)) => {
            const idx = stateIdx++
            if (idx >= record.states.length) {
              record.states[idx] =
                typeof initial === "function" ? (initial as () => T)() : initial
            }
            const setState = (next: T | ((prev: T) => T)) => {
              const prev = record.states[idx] as T
              record.states[idx] =
                typeof next === "function" ? (next as (p: T) => T)(prev) : next
            }
            return [record.states[idx] as T, setState] as const
          },
          useRef: <T,>(initial: T) => {
            const idx = refIdx++
            if (idx >= record.refs.length) {
              record.refs[idx] = { current: initial }
            }
            return record.refs[idx]
          },
          useMemo: <T,>(factory: () => T, deps?: readonly unknown[]) => {
            const idx = memoIdx++
            const prev = record.memos[idx]
            if (!prev || !areDepsEqual(prev.deps, deps)) {
              record.memos[idx] = { value: factory(), deps }
            }
            return record.memos[idx]?.value as T
          },
          useCallback: <T,>(fn: T) => fn,
          useImperativeHandle: () => {},
          useLayoutEffect: (fn: () => void, deps?: readonly unknown[]) => {
            const idx = effectIdx++
            const prev = record.effects[idx]
            const shouldRun =
              !prev || !deps || !prev.hasDeps || !areDepsEqual(prev.deps, deps)
            record.effects[idx] = {
              deps: deps ? [...deps] : undefined,
              hasDeps: Boolean(deps),
            }
            if (shouldRun) {
              pendingEffects.push(fn)
            }
          },
          useId: () => ":r-test:",
          useEffect: (fn: () => void, deps?: readonly unknown[]) => {
            const idx = effectIdx++
            const prev = record.effects[idx]
            const shouldRun =
              !prev || !deps || !prev.hasDeps || !areDepsEqual(prev.deps, deps)
            record.effects[idx] = {
              deps: deps ? [...deps] : undefined,
              hasDeps: Boolean(deps),
            }
            if (shouldRun) {
              pendingEffects.push(fn)
            }
          },
          useContext: (ctx: unknown) =>
            contextMap.has(ctx) ? contextMap.get(ctx) : undefined,
        }
      }

      const fnComponent = element.type as (
        props: Record<string, unknown>
      ) => React.ReactNode
      const rendered = fnComponent(element.props)
      return renderNode(rendered, `${path}.c`, contextMap)
    }

    if ("children" in element.props) {
      return React.cloneElement(
        element,
        undefined,
        renderNode(
          element.props.children as React.ReactNode,
          `${path}.el`,
          contextMap
        )
      )
    }
    return element
  }

  function findElement(
    node: React.ReactNode,
    testID: string
  ): React.ReactElement<Record<string, unknown>> | undefined {
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = findElement(child, testID)
        if (found) return found
      }
      return undefined
    }
    if (!React.isValidElement(node)) return undefined
    const element = node as React.ReactElement<Record<string, unknown>>
    if (element.props.testID === testID) return element
    return findElement(element.props.children as React.ReactNode, testID)
  }

  function render() {
    const prevDispatcher = internals?.H ?? null
    try {
      latestTree = renderNode(buildRoot(), "root", new Map())
      const effectsToRun = pendingEffects.splice(0, pendingEffects.length)
      for (const effect of effectsToRun) {
        effect()
      }
      return latestTree
    } finally {
      if (internals) {
        internals.H = prevDispatcher
      }
    }
  }

  async function flushAsyncEffects() {
    await new Promise((resolve) => setTimeout(resolve, 0))
    render()
    await new Promise((resolve) => setTimeout(resolve, 0))
    render()
  }

  return {
    render,
    getTree: () => latestTree,
    findByTestID: (testID: string) => findElement(latestTree, testID),
    flushAsyncEffects,
  }
}

function ThemeSnapshotProbe({
  onSnapshot,
}: {
  onSnapshot: (snapshot: {
    appTheme: ReturnType<typeof useAppTheme>
    uiTheme: ReturnType<typeof useTheme>
    colors: ReturnType<typeof useThemeColors>
  }) => void
}) {
  const appTheme = useAppTheme()
  const uiTheme = useTheme()
  const colors = useThemeColors()
  onSnapshot({ appTheme, uiTheme, colors })
  return null
}

function ThemeScreenHarness({
  onSnapshot,
}: {
  onSnapshot: (snapshot: {
    appTheme: ReturnType<typeof useAppTheme>
    uiTheme: ReturnType<typeof useTheme>
    colors: ReturnType<typeof useThemeColors>
  }) => void
}) {
  const appTheme = useAppTheme()
  return React.createElement(
    React.Fragment,
    null,
    React.createElement(ThemeSnapshotProbe, { onSnapshot }),
    React.createElement(ThemeScreen, {
      themes: THEME_REGISTRY.list(),
      preference: appTheme.preference,
      activeThemeId: appTheme.themeId,
      resolvedMode: appTheme.mode,
      customRgb: appTheme.customRgb,
      onSelectPreference: (preference) => {
        void appTheme.setPreference(preference)
      },
      onSelectTheme: (nextId) => {
        void appTheme.setThemeId(nextId)
      },
      onSelectSavedCustomTheme: (customId) => {
        void appTheme.selectSavedCustomTheme(customId)
      },
      onApplyCustomTheme: (input) => {
        void appTheme.setCustomTheme({ r: input.r, g: input.g, b: input.b })
      },
      onBack: vi.fn(),
    })
  )
}

describe("Mobile theme runtime integration", () => {
  beforeEach(() => {
    storage.clear()
    setColorScheme.mockClear()
    mockSystemScheme = "light"
  })

  it("restores saved preference & theme from AsyncStorage on cold start and propagates across ThemeProvider, NavigationThemeProvider, and NativeWind vars", async () => {
    storage.set(THEME_PREFERENCE_STORAGE_KEY, "dark")
    storage.set(THEME_NAME_STORAGE_KEY, "goibibo")

    let latestSnapshot:
      | {
          appTheme: ReturnType<typeof useAppTheme>
          uiTheme: ReturnType<typeof useTheme>
          colors: ReturnType<typeof useThemeColors>
        }
      | undefined

    const mounted = mountWithHooks(() =>
      React.createElement(
        MobileThemeProvider,
        null,
        React.createElement(
          NavigationThemeProvider,
          null,
          React.createElement(ThemeSnapshotProbe, {
            onSnapshot: (snapshot) => {
              latestSnapshot = snapshot
            },
          })
        )
      )
    )

    mounted.render()
    await mounted.flushAsyncEffects()

    expect(latestSnapshot?.appTheme.restored).toBe(true)
    expect(latestSnapshot?.appTheme.preference).toBe("dark")
    expect(latestSnapshot?.appTheme.themeId).toBe("goibibo")
    expect(latestSnapshot?.appTheme.mode).toBe("dark")

    const expectedColors = resolveThemeColors("goibibo", "dark")
    expect(latestSnapshot?.uiTheme.themeId).toBe("goibibo")
    expect(latestSnapshot?.uiTheme.mode).toBe("dark")
    expect(latestSnapshot?.colors).toEqual(expectedColors)

    const routerThemeProvider = mounted.findByTestID(
      "expo-router-theme-provider"
    )
    expect(routerThemeProvider?.props.value).toMatchObject({
      dark: true,
      colors: {
        primary: expectedColors.brand,
        background: expectedColors.bg,
        card: expectedColors.bg,
        text: expectedColors.text,
      },
    })
    expect(setColorScheme).toHaveBeenCalledWith("dark")

    // Cycle through remaining presets + custom RGB theme and check NativeWind vars & AsyncStorage
    for (const preset of THEME_REGISTRY.list()) {
      await latestSnapshot?.appTheme.setThemeId(preset.id)
      mounted.render()

      expect(latestSnapshot?.uiTheme.themeId).toBe(preset.id)
      expect(latestSnapshot?.colors).toEqual(
        resolveThemeColors(preset.id, "dark")
      )
      expect(storage.get(THEME_NAME_STORAGE_KEY)).toBe(preset.id)
    }

    const customRgb = { r: 220, g: 80, b: 60 }
    await latestSnapshot?.appTheme.setCustomTheme(customRgb)
    mounted.render()

    const customTheme = createCustomThemeFromRgb(customRgb)
    expect(latestSnapshot?.uiTheme.themeId).toBe(CUSTOM_THEME_ID)
    expect(latestSnapshot?.colors.brand).toBe(customTheme.colors.brand.dark)
    expect(storage.get(THEME_NAME_STORAGE_KEY)).toBe(CUSTOM_THEME_ID)
    expect(storage.get(THEME_CUSTOM_RGB_STORAGE_KEY)).toBe(
      JSON.stringify(customRgb)
    )

    const tree = mounted.getTree() as React.ReactElement<{
      children?: React.ReactNode
    }>
    const themeProviderEl = tree.props.children as React.ReactElement<{
      children?: React.ReactElement<{ style?: Record<string, string> }>
    }>
    expect(themeProviderEl.props.children?.props.style).toEqual(
      toNativeRgbVarMap(customTheme, "dark")
    )
  })

  it("integrates ThemeScreen and ThemePreviewSheet confirmation flow into MobileThemeProvider state", async () => {
    let latestSnapshot:
      | {
          appTheme: ReturnType<typeof useAppTheme>
          uiTheme: ReturnType<typeof useTheme>
          colors: ReturnType<typeof useThemeColors>
        }
      | undefined

    const mounted = mountWithHooks(() =>
      React.createElement(
        MobileThemeProvider,
        null,
        React.createElement(ThemeScreenHarness, {
          onSnapshot: (snapshot) => {
            latestSnapshot = snapshot
          },
        })
      )
    )

    mounted.render()
    await mounted.flushAsyncEffects()
    expect(latestSnapshot?.uiTheme.themeId).toBe(DEFAULT_THEME_ID)

    // Tap Indigo option -> opens preview sheet without switching yet
    const indigoOption = mounted.findByTestID("theme-option-indigo")
    ;(indigoOption?.props.onPress as (() => void) | undefined)?.()
    mounted.render()

    expect(mounted.findByTestID("theme-switch-alert")).toBeTruthy()
    expect(latestSnapshot?.uiTheme.themeId).toBe(DEFAULT_THEME_ID)

    // Toggle preview controls inside sheet, then cancel
    const previewDark = mounted.findByTestID("theme-preview-mode-dark")
    ;(previewDark?.props.onPress as (() => void) | undefined)?.()
    mounted.render()

    const leavesTab = mounted.findByTestID("theme-preview-tab-leaves")
    ;(leavesTab?.props.onPress as (() => void) | undefined)?.()
    mounted.render()

    const cancelButton = mounted.findByTestID("theme-switch-cancel")
    ;(cancelButton?.props.onPress as (() => void) | undefined)?.()
    mounted.render()

    expect(mounted.findByTestID("theme-switch-alert")).toBeUndefined()
    expect(latestSnapshot?.uiTheme.themeId).toBe(DEFAULT_THEME_ID)

    // Re-open Indigo and confirm switch
    ;(
      mounted.findByTestID("theme-option-indigo")?.props.onPress as
        | (() => void)
        | undefined
    )?.()
    mounted.render()

    const confirmButton = mounted.findByTestID("theme-switch-confirm")
    ;(confirmButton?.props.onPress as (() => void) | undefined)?.()
    await Promise.resolve()
    mounted.render()

    expect(latestSnapshot?.uiTheme.themeId).toBe("indigo")
    expect(latestSnapshot?.colors).toEqual(
      resolveThemeColors("indigo", "light")
    )
    expect(storage.get(THEME_NAME_STORAGE_KEY)).toBe("indigo")

    // Hydrate from server with multiple custom themes, then clear on sign-out
    const customId = "11111111-1111-4111-8111-111111111111"
    await latestSnapshot?.appTheme.hydrateFromServer({
      preference: {
        mode: "dark",
        themeId: CUSTOM_THEME_ID,
        activeCustomThemeId: customId,
      },
      customThemes: [
        {
          id: customId,
          name: "Sunset Coral",
          r: 234,
          g: 88,
          b: 12,
          tone: "warm",
          createdAt: "2026-12-14T00:00:00.000Z",
          updatedAt: "2026-12-14T00:00:00.000Z",
        },
      ],
    })
    mounted.render()
    expect(latestSnapshot?.appTheme.themeId).toBe(CUSTOM_THEME_ID)
    expect(latestSnapshot?.appTheme.activeCustomThemeId).toBe(customId)
    expect(latestSnapshot?.appTheme.savedCustomThemes).toHaveLength(1)

    await latestSnapshot?.appTheme.clearUserThemeCache()
    mounted.render()
    expect(latestSnapshot?.appTheme.themeId).toBe(DEFAULT_THEME_ID)
    expect(latestSnapshot?.appTheme.savedCustomThemes).toEqual([])
    expect(storage.has(THEME_CUSTOM_RGB_STORAGE_KEY)).toBe(false)
  })
})

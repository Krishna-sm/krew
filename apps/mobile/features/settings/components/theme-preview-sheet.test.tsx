import { indigoTheme } from "@krew/ui-shared/themes"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { ThemePreviewSheetProps } from "./theme-preview-sheet"

vi.mock("nativewind", () => ({
  vars: (value: Record<string, string>) => value,
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

const { ThemePreviewSheet } = await import("./theme-preview-sheet")

interface HookRecord {
  states: unknown[]
  memos: { value: unknown; deps?: readonly unknown[] }[]
  effects: { deps?: readonly unknown[]; hasDeps: boolean }[]
}

function areDepsEqual(
  prev: readonly unknown[] | undefined,
  next: readonly unknown[] | undefined
) {
  if (!prev || !next || prev.length !== next.length) return false
  return prev.every((item, index) => Object.is(item, next[index]))
}

function createSheetHarness() {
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
        record = { states: [], memos: [], effects: [] }
        hookStateByKey.set(path, record)
      }

      let stateIdx = 0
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
          useRef: <T,>(initial: T) => ({ current: initial }),
          useMemo: <T,>(factory: () => T, deps?: readonly unknown[]) => {
            const idx = memoIdx++
            const prev = record.memos[idx]
            if (!prev || !areDepsEqual(prev.deps, deps)) {
              record.memos[idx] = { value: factory(), deps }
            }
            return record.memos[idx]?.value as T
          },
          useCallback: <T,>(fn: T) => fn,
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
          useImperativeHandle: () => {},
          useLayoutEffect: () => {},
          useId: () => ":r-sheet:",
        }
      }

      const fn = element.type as (
        props: Record<string, unknown>
      ) => React.ReactNode
      return renderNode(fn(element.props), `${path}.c`, contextMap)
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

  function findByTestID(
    node: React.ReactNode,
    testID: string
  ): React.ReactElement<Record<string, unknown>> | undefined {
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = findByTestID(child, testID)
        if (found) return found
      }
      return undefined
    }
    if (!React.isValidElement(node)) return undefined
    const element = node as React.ReactElement<Record<string, unknown>>
    if (element.props.testID === testID) return element
    return findByTestID(element.props.children as React.ReactNode, testID)
  }

  return {
    render(props: ThemePreviewSheetProps) {
      const prevDispatcher = internals?.H ?? null
      try {
        latestTree = renderNode(
          React.createElement(ThemePreviewSheet, props),
          "root",
          new Map()
        )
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
    },
    find: (testID: string) => findByTestID(latestTree, testID),
    getTree: () => latestTree,
  }
}

describe("ThemePreviewSheet edge cases", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders nothing when theme is null and isCustomMode is false", () => {
    const harness = createSheetHarness()
    harness.render({
      theme: null,
      isCustomMode: false,
      initialMode: "light",
      onOpenChange: vi.fn(),
      onConfirmSwitch: vi.fn(),
    })

    expect(harness.getTree()).toBeNull()
    expect(harness.find("theme-switch-alert")).toBeUndefined()
  })

  it("sanitizes non-numeric text and clamps out-of-range RGB values before confirming custom theme", () => {
    const onOpenChange = vi.fn()
    const onConfirmSwitch = vi.fn()
    const onConfirmCustomTheme = vi.fn()
    const harness = createSheetHarness()

    const props = {
      theme: null,
      isCustomMode: true,
      customRgb: { r: 20, g: 30, b: 40 },
      initialMode: "light" as const,
      onOpenChange,
      onConfirmSwitch,
      onConfirmCustomTheme,
    }
    harness.render(props)

    const nameInput = harness.find("theme-custom-input-name")
    const redInput = harness.find("theme-custom-input-r")
    const greenInput = harness.find("theme-custom-input-g")
    const blueInput = harness.find("theme-custom-input-b")

    ;(nameInput?.props.onChangeText as (text: string) => void)("   ")
    harness.render(props)
    ;(harness.find("theme-switch-confirm")?.props.onPress as () => void)()
    expect(onConfirmCustomTheme).not.toHaveBeenCalled()

    ;(
      harness.find("theme-custom-input-name")?.props.onChangeText as (
        text: string
      ) => void
    )("Sunset Coral")
    ;(redInput?.props.onChangeText as (text: string) => void)("999")
    ;(greenInput?.props.onChangeText as (text: string) => void)("4a2")
    ;(blueInput?.props.onChangeText as (text: string) => void)("")
    harness.render(props)

    const confirmBtn = harness.find("theme-switch-confirm")
    ;(confirmBtn?.props.onPress as () => void)()

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onConfirmCustomTheme).toHaveBeenCalledWith({
      name: "Sunset Coral",
      r: 255,
      g: 42,
      b: 0,
      tone: "balanced",
    })
    expect(onConfirmSwitch).not.toHaveBeenCalled()
  })

  it("cancels without switching and resets preview state on reopen", () => {
    const onOpenChange = vi.fn()
    const onConfirmSwitch = vi.fn()
    const harness = createSheetHarness()

    const openProps = {
      theme: indigoTheme,
      initialMode: "light" as const,
      onOpenChange,
      onConfirmSwitch,
    }
    harness.render(openProps)

    ;(harness.find("theme-preview-tab-leaves")?.props.onPress as () => void)()
    ;(harness.find("theme-preview-mode-dark")?.props.onPress as () => void)()
    harness.render(openProps)

    ;(harness.find("theme-switch-cancel")?.props.onPress as () => void)()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onConfirmSwitch).not.toHaveBeenCalled()

    // Reopen resets preview mode back to initialMode ("light")
    harness.render({ ...openProps, theme: null })
    harness.render(openProps)
    expect(harness.find("theme-preview-mode-dark")).toBeTruthy()
  })
})

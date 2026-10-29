import * as React from "react"
import { vi } from "vitest"

type Cleanup = () => void
type Dispatcher = Record<string, unknown>

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE: {
      H: Dispatcher | null
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

export function runHook<T>(hook: () => T) {
  const cleanups: Cleanup[] = []
  const setters: ReturnType<typeof vi.fn>[] = []

  internals.H = {
    useRef: <V>(current: V) => ({ current }),
    useState: <V>(initial: V | (() => V)) => {
      const setter = vi.fn()
      setters.push(setter)
      return [
        typeof initial === "function" ? (initial as () => V)() : initial,
        setter,
      ]
    },
    useEffect: (effect: () => Cleanup | void) => {
      const cleanup = effect()
      if (cleanup) cleanups.push(cleanup)
    },
    useCallback: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
    useMemo: <V>(factory: () => V) => factory(),
  }

  const result = hook()
  internals.H = null

  return {
    result,
    setters,
    unmount: () => cleanups.forEach((cleanup) => cleanup()),
  }
}

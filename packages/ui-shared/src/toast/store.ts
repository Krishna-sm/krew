export type ToastVariant = "neutral" | "success" | "info" | "warning" | "error"

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastOptions<P extends string> {
  description?: string
  action?: ToastAction
  duration?: number
  dismissible?: boolean
  id?: string
  position?: P
}

export interface Toast<P extends string> {
  id: string
  variant: ToastVariant
  title: string
  description?: string
  action?: ToastAction
  duration: number
  dismissible: boolean
  position?: P
  closing: boolean
}

export const TOAST_MAX_VISIBLE = 3
export const TOAST_DURATION = 4000
export const TOAST_DURATION_LONG = 6000
export const TOAST_EXIT_DURATION = 200

export function resolveDuration(
  variant: ToastVariant,
  options: Pick<ToastOptions<string>, "duration" | "description" | "action">
): number {
  if (options.duration !== undefined) return options.duration
  if (variant === "error") return Infinity
  if (options.description || options.action) return TOAST_DURATION_LONG
  return TOAST_DURATION
}

interface Timer {
  remaining: number
  startedAt: number
  handle?: ReturnType<typeof setTimeout>
}

export interface ToastStore<P extends string> {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => readonly Toast<P>[]
  add: (
    variant: ToastVariant,
    title: string,
    options?: ToastOptions<P>
  ) => string
  dismiss: (id?: string) => void
  runAction: (id: string) => void
  positionOf: (toast: Toast<P>) => P
  mount: (defaultPosition: P) => () => void
  pause: (position: P) => void
  resume: (position: P) => void
}

export function createToastStore<P extends string>(
  initialPosition: P
): ToastStore<P> {
  let toasts: readonly Toast<P>[] = []
  let defaultPosition = initialPosition
  let mounted = false
  let nextId = 0
  const listeners = new Set<() => void>()
  const timers = new Map<string, Timer>()
  const paused = new Set<P>()

  const emit = () => listeners.forEach((listener) => listener())

  const positionOf = (toast: Toast<P>) => toast.position ?? defaultPosition

  const startTimer = (toast: Toast<P>) => {
    const timer = timers.get(toast.id)
    if (!timer || timer.handle || !mounted || paused.has(positionOf(toast)))
      return
    if (timer.remaining === Infinity) return
    timer.startedAt = Date.now()
    timer.handle = setTimeout(() => dismiss(toast.id), timer.remaining)
  }

  const stopTimer = (id: string) => {
    const timer = timers.get(id)
    if (!timer?.handle) return
    clearTimeout(timer.handle)
    timer.handle = undefined
    timer.remaining -= Date.now() - timer.startedAt
  }

  const open = () => toasts.filter((toast) => !toast.closing)

  const remove = (id: string) => {
    toasts = toasts.filter((toast) => !(toast.id === id && toast.closing))
    emit()
  }

  function dismiss(id?: string) {
    const targets = open().filter(
      (toast) => id === undefined || toast.id === id
    )
    if (targets.length === 0) return
    for (const toast of targets) {
      stopTimer(toast.id)
      timers.delete(toast.id)
      setTimeout(() => remove(toast.id), TOAST_EXIT_DURATION)
    }
    const closingIds = new Set(targets.map((toast) => toast.id))
    toasts = toasts.map((toast) =>
      closingIds.has(toast.id) ? { ...toast, closing: true } : toast
    )
    emit()
  }

  const trim = (position: P) => {
    const stack = open().filter((toast) => positionOf(toast) === position)
    stack
      .slice(0, Math.max(0, stack.length - TOAST_MAX_VISIBLE))
      .forEach((toast) => dismiss(toast.id))
  }

  const add = (
    variant: ToastVariant,
    title: string,
    options: ToastOptions<P> = {}
  ) => {
    const duplicate = open().find((toast) => toast.id === options.id)
    const id = duplicate?.id ?? options.id ?? `toast-${++nextId}`
    const duration = resolveDuration(variant, options)
    const toast: Toast<P> = {
      id,
      variant,
      title,
      description: options.description,
      action: options.action,
      duration,
      dismissible: duration === Infinity || (options.dismissible ?? false),
      position: options.position,
      closing: false,
    }

    stopTimer(id)
    timers.set(id, { remaining: duration, startedAt: 0 })
    toasts = duplicate
      ? toasts.map((existing) => (existing.id === id ? toast : existing))
      : [...toasts.filter((existing) => existing.id !== id), toast]
    startTimer(toast)
    emit()
    trim(positionOf(toast))
    return id
  }

  const runAction = (id: string) => {
    const toast = open().find((candidate) => candidate.id === id)
    if (!toast?.action) return
    dismiss(id)
    toast.action.onClick()
  }

  const mount = (position: P) => {
    defaultPosition = position
    mounted = true
    const positions = new Set(open().map(positionOf))
    positions.forEach(trim)
    open().forEach(startTimer)
    emit()
    return () => {
      mounted = false
      open().forEach((toast) => stopTimer(toast.id))
    }
  }

  const pause = (position: P) => {
    paused.add(position)
    open()
      .filter((toast) => positionOf(toast) === position)
      .forEach((toast) => stopTimer(toast.id))
  }

  const resume = (position: P) => {
    paused.delete(position)
    open()
      .filter((toast) => positionOf(toast) === position)
      .forEach(startTimer)
  }

  return {
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot: () => toasts,
    add,
    dismiss,
    runAction,
    positionOf,
    mount,
    pause,
    resume,
  }
}

type ToastShow<P extends string> = (
  title: string,
  options?: ToastOptions<P>
) => string

export type ToastApi<P extends string> = ToastShow<P> & {
  success: ToastShow<P>
  info: ToastShow<P>
  warning: ToastShow<P>
  error: ToastShow<P>
  dismiss: (id?: string) => void
}

export function createToastApi<P extends string>(
  store: ToastStore<P>
): ToastApi<P> {
  const show =
    (variant: ToastVariant): ToastShow<P> =>
    (title, options) =>
      store.add(variant, title, options)

  return Object.assign(show("neutral"), {
    success: show("success"),
    info: show("info"),
    warning: show("warning"),
    error: show("error"),
    dismiss: store.dismiss,
  })
}

export const TOAST_DECK = { peek: 12, gap: 8, scaleStep: 0.05 } as const

export interface ToastDeckSlot {
  offset: number
  scale: number
  height: number
}

export function layoutDeck(
  heights: readonly number[],
  expanded: boolean
): { slots: ToastDeckSlot[]; extent: number } {
  const front = heights[0] ?? 0
  if (!expanded) {
    return {
      slots: heights.map((_, index) => ({
        offset: index * TOAST_DECK.peek,
        scale: 1 - index * TOAST_DECK.scaleStep,
        height: front,
      })),
      extent: heights.length && front + (heights.length - 1) * TOAST_DECK.peek,
    }
  }
  let offset = 0
  const slots = heights.map((height) => {
    const slot = { offset, scale: 1, height }
    offset += height + TOAST_DECK.gap
    return slot
  })
  return { slots, extent: Math.max(0, offset - TOAST_DECK.gap) }
}

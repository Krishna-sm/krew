"use client"

import {
  createToastApi,
  createToastStore,
  layoutDeck,
  type Toast,
  type ToastDeckSlot,
  type ToastVariant,
} from "@krew/ui-shared/toast"
import * as React from "react"

import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Icon, type IconName } from "../icon"
import { Typography } from "../typography"

export const TOAST_POSITIONS = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const

export type ToastPosition = (typeof TOAST_POSITIONS)[number]

const store = createToastStore<ToastPosition>("top-right")

export const toast = createToastApi(store)

const VARIANTS: Record<
  Exclude<ToastVariant, "neutral">,
  { icon: IconName; className: string; label: string }
> = {
  success: {
    icon: "CheckCircle",
    className: "text-status-approved",
    label: "Success",
  },
  info: { icon: "Info", className: "text-status-upcoming", label: "Info" },
  warning: {
    icon: "WarningCircle",
    className: "text-status-pending",
    label: "Warning",
  },
  error: { icon: "XCircle", className: "text-status-rejected", label: "Error" },
  loading: {
    icon: "Loader",
    className: "animate-spin text-text-muted motion-reduce:animate-none",
    label: "Loading",
  },
}

const STACK_CLASSES: Record<ToastPosition, string> = {
  "top-left": "top-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-4 right-4",
}

const HIDDEN_TRANSFORMS: Record<ToastPosition, string> = {
  "top-left": "translateX(-100%)",
  "top-center": "translateY(-100%)",
  "top-right": "translateX(100%)",
  "bottom-left": "translateX(-100%)",
  "bottom-center": "translateY(100%)",
  "bottom-right": "translateX(100%)",
}

const isTop = (position: ToastPosition) => position.startsWith("top")

const noToasts: readonly Toast<ToastPosition>[] = []

export interface ToasterProps {
  position?: ToastPosition
}

export function Toaster({ position = "top-right" }: ToasterProps) {
  const toasts = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => noToasts
  )

  React.useEffect(() => store.mount(position), [position])

  const regionsRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const focusNewest = (event: KeyboardEvent) => {
      if (event.key !== "F6") return
      const newest = store
        .getSnapshot()
        .filter((item) => !item.closing)
        .at(-1)
      const element = newest
        ? regionsRef.current?.querySelector<HTMLElement>(
            `[data-toast-id="${CSS.escape(newest.id)}"]`
          )
        : undefined
      if (!element) return
      event.preventDefault()
      element.focus()
    }
    document.addEventListener("keydown", focusNewest)
    return () => document.removeEventListener("keydown", focusNewest)
  }, [])

  return (
    <div ref={regionsRef}>
      {TOAST_POSITIONS.map((stackPosition) => (
        <ToastStack
          key={stackPosition}
          position={stackPosition}
          toasts={toasts.filter(
            (item) => store.positionOf(item) === stackPosition
          )}
        />
      ))}
    </div>
  )
}

function ToastStack({
  position,
  toasts,
}: {
  position: ToastPosition
  toasts: readonly Toast<ToastPosition>[]
}) {
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [heights, setHeights] = React.useState<Record<string, number>>({})
  const expanded = hovered || focused
  const empty = toasts.length === 0

  React.useEffect(() => {
    if (empty) {
      setHovered(false)
      setFocused(false)
    }
  }, [empty])

  React.useEffect(() => {
    if (expanded) store.pause(position)
    else store.resume(position)
  }, [expanded, position])

  const reportHeight = React.useCallback((id: string, height: number) => {
    setHeights((current) =>
      current[id] === height ? current : { ...current, [id]: height }
    )
  }, [])

  const newestFirst = [...toasts].reverse()
  const { slots, extent } = layoutDeck(
    newestFirst.map((item) => heights[item.id] ?? 0),
    expanded
  )

  return (
    <div
      data-toast-position={position}
      data-expanded={expanded ? "" : undefined}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false)
      }}
      style={{ height: extent }}
      className={cn(
        "fixed z-60 w-[calc(100vw-32px)] transition-[height] duration-300 sm:w-96",
        empty && "pointer-events-none",
        STACK_CLASSES[position]
      )}
    >
      {newestFirst.map((item, index) => (
        <ToastCard
          key={item.id}
          toast={item}
          position={position}
          index={index}
          slot={slots[index]!}
          expanded={expanded}
          onHeight={reportHeight}
        />
      ))}
    </div>
  )
}

function ToastCard({
  toast: item,
  position,
  index,
  slot,
  expanded,
  onHeight,
}: {
  toast: Toast<ToastPosition>
  position: ToastPosition
  index: number
  slot: ToastDeckSlot
  expanded: boolean
  onHeight: (id: string, height: number) => void
}) {
  const variant =
    item.variant === "neutral" ? undefined : VARIANTS[item.variant]
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = React.useState(false)
  const behind = index > 0 && !expanded
  const top = isTop(position)

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  React.useLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return
    const report = () => onHeight(item.id, content.offsetHeight)
    report()
    const observer = new ResizeObserver(report)
    observer.observe(content)
    return () => observer.disconnect()
  }, [item.id, onHeight])

  const shown = mounted && !item.closing
  const direction = top ? 1 : -1

  return (
    <div
      data-toast=""
      data-toast-id={item.id}
      data-variant={item.variant}
      data-closing={item.closing ? "" : undefined}
      data-behind={behind ? "" : undefined}
      role={item.variant === "error" ? "alert" : "status"}
      aria-live={item.variant === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      tabIndex={-1}
      style={{
        zIndex: 100 - index,
        height: slot.height || undefined,
        opacity: shown ? 1 : 0,
        transform: shown
          ? `translateY(${direction * slot.offset}px) scale(${slot.scale})`
          : HIDDEN_TRANSFORMS[position],
      }}
      className={cn(
        "inverse absolute inset-x-0 overflow-hidden rounded-toast border border-border bg-bg text-text shadow-lg outline-none",
        "transition-[transform,opacity,height] duration-300 ease-out motion-reduce:transition-opacity",
        "focus-visible:ring-2 focus-visible:ring-brand",
        top ? "top-0 origin-top" : "bottom-0 origin-bottom"
      )}
    >
      <div
        ref={contentRef}
        className={cn(
          "p-4 transition-opacity duration-300",
          behind && "opacity-0"
        )}
      >
        <div className="flex items-center gap-3">
          {variant && (
            <Icon
              name={variant.icon}
              size="sm"
              className={variant.className}
              data-testid="toast-icon"
            />
          )}
          <Typography
            as="span"
            variant="body-14-medium"
            color="text"
            className="min-w-0 flex-1 wrap-break-word"
          >
            {variant && <span className="sr-only">{variant.label}: </span>}
            {item.title}
          </Typography>
          {item.action && (
            <Button
              variant="ghost"
              tabIndex={behind ? -1 : undefined}
              className="-my-3 shrink-0 px-3 text-brand-text hover:bg-text/10"
              onClick={() => store.runAction(item.id)}
            >
              {item.action.label}
            </Button>
          )}
          {item.dismissible && (
            <Button
              variant="ghost"
              aria-label="Dismiss"
              tabIndex={behind ? -1 : undefined}
              className="-my-3 -mr-3 size-11 shrink-0 px-0 text-text-muted hover:bg-text/10 hover:text-text"
              onClick={() => store.dismiss(item.id)}
            >
              <Icon name="X" size={16} />
            </Button>
          )}
        </div>
        {item.description && (
          <Typography
            as="span"
            variant="body-14"
            color="text-muted"
            className={cn("line-clamp-2 block", variant && "pl-8")}
          >
            {item.description}
          </Typography>
        )}
      </div>
    </div>
  )
}

import { Dialog } from "@base-ui/react/dialog"
import * as React from "react"

import { cn } from "../../lib/utils"
import { Icon } from "../icon"
import { Typography } from "../typography"

const DRAG_DISMISS_DISTANCE = 120
const FLICK_MIN_DISTANCE = 24
const FLICK_VELOCITY = 0.5

function shouldDismissDrag(distance: number, velocity: number) {
  return (
    distance > DRAG_DISMISS_DISTANCE ||
    (distance > FLICK_MIN_DISTANCE && velocity >= FLICK_VELOCITY)
  )
}

const ModalDismissContext = React.createContext<(() => void) | null>(null)

export interface ModalProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** When false, Escape and backdrop clicks are ignored; only explicit actions close the modal. */
  dismissible?: boolean
  children?: React.ReactNode
}

function ModalRoot({
  open,
  defaultOpen,
  onOpenChange,
  dismissible = true,
  children,
}: ModalProps) {
  const actionsRef = React.useRef<Dialog.Root.Actions>(null)
  const dismiss = dismissible ? () => actionsRef.current?.close() : null

  return (
    <Dialog.Root
      actionsRef={actionsRef}
      open={open}
      defaultOpen={defaultOpen}
      disablePointerDismissal={!dismissible}
      onOpenChange={(nextOpen, details) => {
        if (!dismissible && details.reason === "escape-key") {
          details.cancel()
          return
        }
        onOpenChange?.(nextOpen)
      }}
    >
      <ModalDismissContext.Provider value={dismiss}>
        {children}
      </ModalDismissContext.Provider>
    </Dialog.Root>
  )
}

export interface ModalTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Merge trigger behaviour into the single child element instead of rendering a `<button>`. */
  asChild?: boolean
  children?: React.ReactNode
}

function ModalTrigger({ asChild, children, ...props }: ModalTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    return <Dialog.Trigger render={children} {...props} />
  }
  return <Dialog.Trigger {...props}>{children}</Dialog.Trigger>
}

export interface ModalBackdropProps {
  className?: string
}

function ModalBackdrop({ className }: ModalBackdropProps) {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop
        forceRender
        data-testid="modal-backdrop"
        className={cn(
          "fixed inset-0 z-50 min-h-dvh bg-overlay/45 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
          className
        )}
      />
    </Dialog.Portal>
  )
}

export interface ModalContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

function ModalContent({ className, children, ...props }: ModalContentProps) {
  const popupRef = React.useRef<HTMLDivElement>(null)

  return (
    <Dialog.Portal>
      <Dialog.Viewport className="fixed inset-0 z-50 flex items-end justify-center sm:grid sm:place-items-center sm:p-4">
        <Dialog.Popup
          ref={popupRef}
          aria-modal="true"
          className={cn(
            "flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-sheet border border-border bg-surface pb-[env(safe-area-inset-bottom)] wrap-anywhere text-text transition-[opacity,translate,scale,transform] duration-200 ease-out outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity motion-safe:max-sm:data-ending-style:translate-y-full motion-safe:max-sm:data-starting-style:translate-y-full sm:max-h-[calc(100dvh-2rem)] sm:max-w-lg sm:rounded-sheet sm:pb-0 sm:data-ending-style:scale-[0.98] sm:data-starting-style:scale-[0.98]",
            className
          )}
          {...props}
        >
          <ModalDragHandle popupRef={popupRef} />
          {children}
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  )
}

interface DragStart {
  pointerId: number
  y: number
  time: number
}

function ModalDragHandle({
  popupRef,
}: {
  popupRef: React.RefObject<HTMLDivElement | null>
}) {
  const dismiss = React.useContext(ModalDismissContext)
  const startRef = React.useRef<DragStart | null>(null)

  function moveSheet(distance: number | null) {
    const popup = popupRef.current
    if (!popup) return
    popup.style.transition = distance === null ? "" : "none"
    popup.style.transform = distance === null ? "" : `translateY(${distance}px)`
  }

  function distanceFrom(event: React.PointerEvent, start: DragStart) {
    return Math.max(0, event.clientY - start.y)
  }

  const dragHandlers = dismiss && {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      startRef.current = {
        pointerId: event.pointerId,
        y: event.clientY,
        time: event.timeStamp,
      }
    },
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
      const start = startRef.current
      if (start?.pointerId !== event.pointerId) return
      moveSheet(distanceFrom(event, start))
    },
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => {
      const start = startRef.current
      if (start?.pointerId !== event.pointerId) return
      startRef.current = null
      moveSheet(null)
      const distance = distanceFrom(event, start)
      const elapsed = Math.max(event.timeStamp - start.time, 1)
      if (shouldDismissDrag(distance, distance / elapsed)) dismiss()
    },
    onPointerCancel: () => {
      startRef.current = null
      moveSheet(null)
    },
  }

  return (
    <div
      aria-hidden="true"
      data-testid="modal-drag-handle"
      className="flex h-6 shrink-0 touch-none justify-center pt-2 sm:hidden"
      {...dragHandlers}
    >
      <span className="h-1 w-9 rounded-full bg-border" />
    </div>
  )
}

export interface ModalHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

function ModalHeader({ className, children, ...props }: ModalHeaderProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-1 px-5 py-3 pr-14 sm:pt-5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface ModalTitleProps {
  className?: string
  children?: React.ReactNode
}

function ModalTitle({ className, children }: ModalTitleProps) {
  return (
    <Dialog.Title
      render={
        <Typography
          as="h2"
          variant="heading-20"
          color="text"
          className={className}
        />
      }
    >
      {children}
    </Dialog.Title>
  )
}

export interface ModalDescriptionProps {
  className?: string
  children?: React.ReactNode
}

function ModalDescription({ className, children }: ModalDescriptionProps) {
  return (
    <Dialog.Description
      render={
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className={className}
        />
      }
    >
      {children}
    </Dialog.Description>
  )
}

export interface ModalCloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label"?: string
}

function ModalCloseButton({
  className,
  "aria-label": ariaLabel = "Close",
  ...props
}: ModalCloseButtonProps) {
  return (
    <Dialog.Close
      aria-label={ariaLabel}
      className={cn(
        "absolute top-2 right-4 inline-flex size-8 items-center justify-center rounded-chip border border-border bg-bg text-text-muted transition-colors hover:text-text focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:top-4",
        className
      )}
      {...props}
    >
      <Icon name="X" size={16} color="currentColor" aria-hidden={true} />
    </Dialog.Close>
  )
}

export interface ModalBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

function useOverflowing(ref: React.RefObject<HTMLElement | null>) {
  const [overflowing, setOverflowing] = React.useState(false)

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () =>
      setOverflowing(element.scrollHeight > element.clientHeight)
    const resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(element)
    const mutationObserver = new MutationObserver(update)
    mutationObserver.observe(element, { childList: true, subtree: true })
    update()
    return () => {
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [ref])

  return overflowing
}

function ModalBody({ className, children, ...props }: ModalBodyProps) {
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const overflowing = useOverflowing(bodyRef)

  return (
    <div
      ref={bodyRef}
      tabIndex={overflowing ? 0 : undefined}
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-2 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none focus-visible:ring-inset",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

function ModalFooter({ className, children, ...props }: ModalFooterProps) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export type ModalComponent = typeof ModalRoot & {
  Trigger: typeof ModalTrigger
  Backdrop: typeof ModalBackdrop
  Content: typeof ModalContent
  Header: typeof ModalHeader
  Title: typeof ModalTitle
  Description: typeof ModalDescription
  CloseButton: typeof ModalCloseButton
  Body: typeof ModalBody
  Footer: typeof ModalFooter
}

export const Modal: ModalComponent = Object.assign(ModalRoot, {
  Trigger: ModalTrigger,
  Backdrop: ModalBackdrop,
  Content: ModalContent,
  Header: ModalHeader,
  Title: ModalTitle,
  Description: ModalDescription,
  CloseButton: ModalCloseButton,
  Body: ModalBody,
  Footer: ModalFooter,
})

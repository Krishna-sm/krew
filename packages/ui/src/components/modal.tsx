import { Dialog } from "@base-ui/react/dialog"
import * as React from "react"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Typography } from "./typography"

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
  return (
    <Dialog.Root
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
      {children}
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
  return (
    <Dialog.Portal>
      <Dialog.Viewport className="fixed inset-0 z-50 grid place-items-center p-4">
        <Dialog.Popup
          aria-modal="true"
          className={cn(
            "flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-sheet border border-border bg-surface text-text outline-none transition-[opacity,scale] duration-200 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-opacity",
            className
          )}
          {...props}
        >
          {children}
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  )
}

export interface ModalHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

function ModalHeader({ className, children, ...props }: ModalHeaderProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-1 px-5 pt-5 pb-3 pr-14",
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
        "absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-chip border border-border bg-bg text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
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

function ModalBody({ className, children, ...props }: ModalBodyProps) {
  return (
    <div
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-2",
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

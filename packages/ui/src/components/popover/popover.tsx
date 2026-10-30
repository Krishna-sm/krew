import { Popover as BasePopover } from "@base-ui/react/popover"
import {
  DEFAULT_ARROW_PADDING,
  DEFAULT_POPOVER_ALIGN_OFFSET,
  DEFAULT_POPOVER_COLLISION_PADDING,
  DEFAULT_POPOVER_SIDE_OFFSET,
  type PopoverAlign,
  type PopoverSide,
  toPlacement,
} from "@krew/ui-shared/popover"
import * as React from "react"
import { cn } from "../../lib/utils"
import { Icon } from "../icon"
import { Typography } from "../typography"

interface PopoverContextValue {
  showPlacement: boolean
  side?: PopoverSide
  align?: PopoverAlign
}

const PopoverContext = React.createContext<PopoverContextValue>({
  showPlacement: true,
})

export interface PopoverRootProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (
    open: boolean,
    details?: BasePopover.Root.ChangeEventDetails
  ) => void
  onOpenChangeComplete?: (open: boolean) => void
  dismissible?: boolean
  modal?: boolean | "trap-focus"
  showPlacement?: boolean
  actionsRef?: React.RefObject<BasePopover.Root.Actions | null>
  triggerId?: string | null
  defaultTriggerId?: string | null
  children?: React.ReactNode
}

function PopoverRoot({
  open,
  defaultOpen,
  onOpenChange,
  dismissible = true,
  modal = false,
  showPlacement = true,
  children,
  ...props
}: PopoverRootProps) {
  const contextValue = React.useMemo(() => ({ showPlacement }), [showPlacement])

  return (
    <PopoverContext.Provider value={contextValue}>
      <BasePopover.Root
        open={open}
        defaultOpen={defaultOpen}
        modal={modal}
        onOpenChange={(nextOpen, details) => {
          if (
            !dismissible &&
            (details.reason === "outside-press" ||
              details.reason === "escape-key")
          ) {
            details.cancel()
            return
          }
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      >
        {children}
      </BasePopover.Root>
    </PopoverContext.Provider>
  )
}

export interface PopoverTriggerProps extends React.ComponentProps<
  typeof BasePopover.Trigger
> {
  asChild?: boolean
}

function PopoverTrigger({
  ref,
  asChild,
  children,
  render,
  ...props
}: PopoverTriggerProps) {
  const triggerRender =
    render ?? (asChild && React.isValidElement(children) ? children : undefined)

  return (
    <BasePopover.Trigger ref={ref} render={triggerRender} {...props}>
      {triggerRender ? undefined : children}
    </BasePopover.Trigger>
  )
}

export type PopoverPortalProps = React.ComponentProps<typeof BasePopover.Portal>

function PopoverPortal(props: PopoverPortalProps) {
  return <BasePopover.Portal {...props} />
}

export interface PopoverPositionerProps extends React.ComponentProps<
  typeof BasePopover.Positioner
> {
  side?: PopoverSide
  align?: PopoverAlign
  showPlacement?: boolean
}

function PopoverPositioner({
  ref,
  side = "bottom",
  align = "center",
  sideOffset = DEFAULT_POPOVER_SIDE_OFFSET,
  alignOffset = DEFAULT_POPOVER_ALIGN_OFFSET,
  collisionPadding = DEFAULT_POPOVER_COLLISION_PADDING,
  arrowPadding = DEFAULT_ARROW_PADDING,
  showPlacement: showPlacementProp,
  className,
  ...props
}: PopoverPositionerProps) {
  const context = React.useContext(PopoverContext)
  const showPlacement = showPlacementProp ?? context.showPlacement ?? true
  const placement = toPlacement(side, align)

  const positionerContextValue = React.useMemo(
    () => ({ showPlacement, side, align }),
    [showPlacement, side, align]
  )

  return (
    <PopoverContext.Provider value={positionerContextValue}>
      <BasePopover.Positioner
        ref={ref}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        arrowPadding={arrowPadding}
        data-placement={showPlacement ? placement : undefined}
        className={cn("z-50 max-w-[calc(100vw-16px)]", className)}
        {...props}
      />
    </PopoverContext.Provider>
  )
}

export interface PopoverPopupProps extends React.ComponentProps<
  typeof BasePopover.Popup
> {
  showPlacement?: boolean
}

function PopoverPopup({
  ref,
  className,
  showPlacement: showPlacementProp,
  children,
  ...props
}: PopoverPopupProps) {
  const context = React.useContext(PopoverContext)
  const showPlacement = showPlacementProp ?? context.showPlacement ?? true
  const placement = context.side
    ? toPlacement(context.side, context.align)
    : undefined

  return (
    <BasePopover.Popup
      ref={ref}
      data-placement={showPlacement ? placement : undefined}
      className={cn(
        "relative z-50 box-border min-w-48 max-w-[calc(100vw-16px)] rounded-card border border-border bg-surface p-4 text-text shadow-lg outline-none sm:max-w-sm",
        className
      )}
      {...props}
    >
      {children}
    </BasePopover.Popup>
  )
}

export interface PopoverArrowProps extends React.ComponentProps<
  typeof BasePopover.Arrow
> {
  showPlacement?: boolean
}

function PopoverArrow({
  ref,
  className,
  showPlacement: showPlacementProp,
  ...props
}: PopoverArrowProps) {
  const context = React.useContext(PopoverContext)
  const showPlacement = showPlacementProp ?? context.showPlacement ?? true

  if (!showPlacement) {
    return null
  }

  return (
    <BasePopover.Arrow
      ref={ref}
      className={cn(
        "size-2.5 rotate-45 border-border bg-surface",
        "data-[side=bottom]:-top-[5px] data-[side=bottom]:border-t data-[side=bottom]:border-l",
        "data-[side=top]:-bottom-[5px] data-[side=top]:border-b data-[side=top]:border-r",
        "data-[side=left]:-right-[5px] data-[side=left]:border-t data-[side=left]:border-r",
        "data-[side=right]:-left-[5px] data-[side=right]:border-b data-[side=right]:border-l",
        className
      )}
      {...props}
    />
  )
}

export interface PopoverTitleProps {
  className?: string
  children?: React.ReactNode
}

function PopoverTitle({ className, children }: PopoverTitleProps) {
  return (
    <BasePopover.Title
      render={
        <Typography
          as="h2"
          variant="subhead-16"
          color="text"
          className={cn("font-medium", className)}
        />
      }
    >
      {children}
    </BasePopover.Title>
  )
}

export interface PopoverDescriptionProps {
  className?: string
  children?: React.ReactNode
}

function PopoverDescription({ className, children }: PopoverDescriptionProps) {
  return (
    <BasePopover.Description
      render={
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className={cn("mt-1", className)}
        />
      }
    >
      {children}
    </BasePopover.Description>
  )
}

export interface PopoverCloseProps extends React.ComponentProps<
  typeof BasePopover.Close
> {
  asChild?: boolean
}

function PopoverClose({
  ref,
  asChild,
  children,
  render,
  ...props
}: PopoverCloseProps) {
  const closeRender =
    render ?? (asChild && React.isValidElement(children) ? children : undefined)

  return (
    <BasePopover.Close ref={ref} render={closeRender} {...props}>
      {closeRender ? undefined : children}
    </BasePopover.Close>
  )
}

export interface PopoverCloseButtonProps extends React.ComponentProps<
  typeof BasePopover.Close
> {
  "aria-label"?: string
}

function PopoverCloseButton({
  ref,
  className,
  "aria-label": ariaLabel = "Close",
  ...props
}: PopoverCloseButtonProps) {
  return (
    <BasePopover.Close
      ref={ref}
      aria-label={ariaLabel}
      className={cn(
        "absolute top-3 right-3 inline-flex size-6 items-center justify-center rounded-button text-text-muted transition-colors hover:bg-bg hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className
      )}
      {...props}
    >
      <Icon name="X" size={14} color="currentColor" aria-hidden={true} />
    </BasePopover.Close>
  )
}

export type PopoverBackdropProps = React.ComponentProps<
  typeof BasePopover.Backdrop
>

function PopoverBackdrop({ ref, className, ...props }: PopoverBackdropProps) {
  return (
    <BasePopover.Backdrop
      ref={ref}
      className={cn("fixed inset-0 z-40 bg-overlay/20", className)}
      {...props}
    />
  )
}

export type PopoverComponent = typeof PopoverRoot & {
  Root: typeof PopoverRoot
  Trigger: typeof PopoverTrigger
  Portal: typeof PopoverPortal
  Positioner: typeof PopoverPositioner
  Popup: typeof PopoverPopup
  Content: typeof PopoverPopup
  Arrow: typeof PopoverArrow
  Title: typeof PopoverTitle
  Description: typeof PopoverDescription
  Close: typeof PopoverClose
  CloseButton: typeof PopoverCloseButton
  Backdrop: typeof PopoverBackdrop
}

export const Popover: PopoverComponent = Object.assign(PopoverRoot, {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Portal: PopoverPortal,
  Positioner: PopoverPositioner,
  Popup: PopoverPopup,
  Content: PopoverPopup,
  Arrow: PopoverArrow,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
  CloseButton: PopoverCloseButton,
  Backdrop: PopoverBackdrop,
})

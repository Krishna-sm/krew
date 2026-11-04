import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip"
import {
  DEFAULT_TOOLTIP_ALIGN_OFFSET,
  DEFAULT_TOOLTIP_ARROW_PADDING,
  DEFAULT_TOOLTIP_CLOSE_DELAY,
  DEFAULT_TOOLTIP_COLLISION_PADDING,
  DEFAULT_TOOLTIP_DELAY,
  DEFAULT_TOOLTIP_SIDE_OFFSET,
  DEFAULT_TOOLTIP_TIMEOUT,
  TOOLTIP_CONFIG,
  toPlacement,
  type TooltipAlign,
  type TooltipSide,
  type TooltipVariant,
} from "@krew/ui-shared/tooltip"
import * as React from "react"
import { cn } from "../../lib/utils"

/* -------------------------------------------------------------------------------------------------
 * Context
 * -----------------------------------------------------------------------------------------------*/

interface TooltipPositionerContextValue {
  side: TooltipSide
  align: TooltipAlign
}

const TooltipPositionerContext =
  React.createContext<TooltipPositionerContextValue>({
    side: TOOLTIP_CONFIG.side,
    align: TOOLTIP_CONFIG.align,
  })

/* -------------------------------------------------------------------------------------------------
 * TooltipProvider
 * -----------------------------------------------------------------------------------------------*/

export type TooltipProviderProps = React.ComponentProps<
  typeof BaseTooltip.Provider
>

export function TooltipProvider({
  delay = DEFAULT_TOOLTIP_DELAY,
  closeDelay = DEFAULT_TOOLTIP_CLOSE_DELAY,
  timeout = DEFAULT_TOOLTIP_TIMEOUT,
  children,
  ...props
}: TooltipProviderProps) {
  return (
    <BaseTooltip.Provider
      delay={delay}
      closeDelay={closeDelay}
      timeout={timeout}
      {...props}
    >
      {children}
    </BaseTooltip.Provider>
  )
}

/* -------------------------------------------------------------------------------------------------
 * TooltipRoot
 * -----------------------------------------------------------------------------------------------*/

export type TooltipRootProps = React.ComponentProps<typeof BaseTooltip.Root>

export function TooltipRoot({ children, ...props }: TooltipRootProps) {
  return <BaseTooltip.Root {...props}>{children}</BaseTooltip.Root>
}

/* -------------------------------------------------------------------------------------------------
 * TooltipTrigger
 * -----------------------------------------------------------------------------------------------*/

export interface TooltipTriggerProps extends React.ComponentProps<
  typeof BaseTooltip.Trigger
> {
  asChild?: boolean
}

export function TooltipTrigger({
  ref,
  asChild,
  children,
  render,
  delay = DEFAULT_TOOLTIP_DELAY,
  closeDelay = DEFAULT_TOOLTIP_CLOSE_DELAY,
  ...props
}: TooltipTriggerProps) {
  const triggerRender =
    render ?? (asChild && React.isValidElement(children) ? children : undefined)

  return (
    <BaseTooltip.Trigger
      ref={ref}
      render={triggerRender}
      delay={delay}
      closeDelay={closeDelay}
      {...props}
    >
      {triggerRender ? undefined : children}
    </BaseTooltip.Trigger>
  )
}

/* -------------------------------------------------------------------------------------------------
 * TooltipPortal
 * -----------------------------------------------------------------------------------------------*/

export type TooltipPortalProps = React.ComponentProps<typeof BaseTooltip.Portal>

export function TooltipPortal(props: TooltipPortalProps) {
  return <BaseTooltip.Portal {...props} />
}

/* -------------------------------------------------------------------------------------------------
 * TooltipPositioner
 * -----------------------------------------------------------------------------------------------*/

export interface TooltipPositionerProps extends React.ComponentProps<
  typeof BaseTooltip.Positioner
> {
  side?: TooltipSide
  align?: TooltipAlign
}

export function TooltipPositioner({
  ref,
  side = TOOLTIP_CONFIG.side,
  align = TOOLTIP_CONFIG.align,
  sideOffset = DEFAULT_TOOLTIP_SIDE_OFFSET,
  alignOffset = DEFAULT_TOOLTIP_ALIGN_OFFSET,
  collisionPadding = DEFAULT_TOOLTIP_COLLISION_PADDING,
  arrowPadding = DEFAULT_TOOLTIP_ARROW_PADDING,
  className,
  ...props
}: TooltipPositionerProps) {
  const placement = toPlacement(side, align)
  const contextValue = React.useMemo(() => ({ side, align }), [side, align])

  return (
    <TooltipPositionerContext.Provider value={contextValue}>
      <BaseTooltip.Positioner
        ref={ref}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        arrowPadding={arrowPadding}
        data-placement={placement}
        className={cn("z-50", className)}
        {...props}
      />
    </TooltipPositionerContext.Provider>
  )
}

/* -------------------------------------------------------------------------------------------------
 * TooltipPopup
 * -----------------------------------------------------------------------------------------------*/

export interface TooltipPopupProps extends React.ComponentProps<
  typeof BaseTooltip.Popup
> {
  variant?: TooltipVariant
}

export function TooltipPopup({
  ref,
  variant = "default",
  className,
  children,
  ...props
}: TooltipPopupProps) {
  return (
    <BaseTooltip.Popup
      ref={ref}
      data-variant={variant}
      className={cn(
        "relative z-50 box-border inline-flex items-center gap-1.5 rounded-button px-2.5 py-1 text-xs font-medium outline-none select-none",
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        "duration-150 motion-reduce:animate-none motion-reduce:transition-none",
        variant === "default" && [
          "inverse border border-border bg-bg text-text shadow-md",
        ],
        variant === "surface" && [
          "border border-border bg-surface text-text shadow-sm",
        ],
        className
      )}
      {...props}
    >
      {children}
    </BaseTooltip.Popup>
  )
}

/* -------------------------------------------------------------------------------------------------
 * TooltipArrow
 * -----------------------------------------------------------------------------------------------*/

export interface TooltipArrowProps extends React.ComponentProps<
  typeof BaseTooltip.Arrow
> {
  variant?: TooltipVariant
}

export function TooltipArrow({
  ref,
  variant: variantProp,
  className,
  ...props
}: TooltipArrowProps) {
  return (
    <BaseTooltip.Arrow
      ref={ref}
      className={cn(
        "size-2 rotate-45 border-border bg-bg",
        "data-[side=bottom]:-top-1 data-[side=bottom]:border-t data-[side=bottom]:border-l",
        "data-[side=top]:-bottom-1 data-[side=top]:border-b data-[side=top]:border-r",
        "data-[side=left]:-right-1 data-[side=left]:border-t data-[side=left]:border-r",
        "data-[side=right]:-left-1 data-[side=right]:border-b data-[side=right]:border-l",
        variantProp === "surface" && "bg-surface",
        className
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * TooltipShortcut
 * -----------------------------------------------------------------------------------------------*/

export interface TooltipShortcutProps extends React.HTMLAttributes<HTMLElement> {
  shortcut: string
}

export function TooltipShortcut({
  shortcut,
  className,
  ...props
}: TooltipShortcutProps) {
  return (
    <kbd
      className={cn(
        "rounded border border-border/80 bg-surface/40 px-1 py-0.5 font-mono text-[10px] leading-none text-text-muted",
        className
      )}
      {...props}
    >
      {shortcut}
    </kbd>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Shorthand & Compound Tooltip Component
 * -----------------------------------------------------------------------------------------------*/

export interface TooltipProps extends Omit<TooltipRootProps, "children"> {
  content?: React.ReactNode
  shortcut?: string
  side?: TooltipSide
  align?: TooltipAlign
  sideOffset?: number
  alignOffset?: number
  collisionPadding?: number
  arrowPadding?: number
  delay?: number
  closeDelay?: number
  variant?: TooltipVariant
  showArrow?: boolean
  portalContainer?: HTMLElement | null
  popupClassName?: string
  arrowClassName?: string
  children?: React.ReactNode
}

function TooltipBase({
  content,
  shortcut,
  side = TOOLTIP_CONFIG.side,
  align = TOOLTIP_CONFIG.align,
  sideOffset = DEFAULT_TOOLTIP_SIDE_OFFSET,
  alignOffset = DEFAULT_TOOLTIP_ALIGN_OFFSET,
  collisionPadding = DEFAULT_TOOLTIP_COLLISION_PADDING,
  arrowPadding = DEFAULT_TOOLTIP_ARROW_PADDING,
  delay = DEFAULT_TOOLTIP_DELAY,
  closeDelay = DEFAULT_TOOLTIP_CLOSE_DELAY,
  variant = "default",
  showArrow = true,
  portalContainer,
  popupClassName,
  arrowClassName,
  children,
  ...rootProps
}: TooltipProps) {
  if (content !== undefined) {
    return (
      <TooltipRoot {...rootProps}>
        <TooltipTrigger asChild delay={delay} closeDelay={closeDelay}>
          {children}
        </TooltipTrigger>
        <TooltipPortal container={portalContainer}>
          <TooltipPositioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            arrowPadding={arrowPadding}
          >
            <TooltipPopup variant={variant} className={popupClassName}>
              {content}
              {shortcut ? <TooltipShortcut shortcut={shortcut} /> : null}
              {showArrow ? (
                <TooltipArrow variant={variant} className={arrowClassName} />
              ) : null}
            </TooltipPopup>
          </TooltipPositioner>
        </TooltipPortal>
      </TooltipRoot>
    )
  }

  return <TooltipRoot {...rootProps}>{children}</TooltipRoot>
}

export type TooltipComponent = typeof TooltipBase & {
  Root: typeof TooltipRoot
  Trigger: typeof TooltipTrigger
  Portal: typeof TooltipPortal
  Positioner: typeof TooltipPositioner
  Popup: typeof TooltipPopup
  Content: typeof TooltipPopup
  Arrow: typeof TooltipArrow
  Provider: typeof TooltipProvider
  Shortcut: typeof TooltipShortcut
}

export const Tooltip: TooltipComponent = Object.assign(TooltipBase, {
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Positioner: TooltipPositioner,
  Popup: TooltipPopup,
  Content: TooltipPopup,
  Arrow: TooltipArrow,
  Provider: TooltipProvider,
  Shortcut: TooltipShortcut,
})

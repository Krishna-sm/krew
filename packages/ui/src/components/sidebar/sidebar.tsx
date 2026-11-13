"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Icon } from "../icon"
import { Typography } from "../typography"

export interface SidebarContextValue {
  collapsed: boolean
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>
  toggleCollapsed: () => void
  mobileOpen: boolean
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>
  toggleMobileOpen: () => void
  closeMobile: () => void
  isMobileDrawer?: boolean
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

export function useSidebar(): SidebarContextValue {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a <SidebarProvider />")
  }
  return context
}

export interface SidebarProviderProps {
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  mobileOpen?: boolean
  defaultMobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function SidebarProvider({
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  mobileOpen: controlledMobileOpen,
  defaultMobileOpen = false,
  onMobileOpenChange,
  children,
}: SidebarProviderProps) {
  const [uncontrolledCollapsed, setUncontrolledCollapsed] =
    React.useState(defaultCollapsed)
  const isCollapsedControlled = controlledCollapsed !== undefined
  const collapsed = isCollapsedControlled
    ? controlledCollapsed
    : uncontrolledCollapsed

  const [uncontrolledMobileOpen, setUncontrolledMobileOpen] =
    React.useState(defaultMobileOpen)
  const isMobileControlled = controlledMobileOpen !== undefined
  const mobileOpen = isMobileControlled
    ? controlledMobileOpen
    : uncontrolledMobileOpen

  const setCollapsed = React.useCallback(
    (value: React.SetStateAction<boolean>) => {
      const next =
        typeof value === "function"
          ? (value as (prev: boolean) => boolean)(collapsed)
          : value
      if (!isCollapsedControlled) {
        setUncontrolledCollapsed(next)
      }
      onCollapsedChange?.(next)
    },
    [collapsed, isCollapsedControlled, onCollapsedChange]
  )

  const toggleCollapsed = React.useCallback(() => {
    setCollapsed((prev) => !prev)
  }, [setCollapsed])

  const setMobileOpen = React.useCallback(
    (value: React.SetStateAction<boolean>) => {
      const next =
        typeof value === "function"
          ? (value as (prev: boolean) => boolean)(mobileOpen)
          : value
      if (!isMobileControlled) {
        setUncontrolledMobileOpen(next)
      }
      onMobileOpenChange?.(next)
    },
    [mobileOpen, isMobileControlled, onMobileOpenChange]
  )

  const toggleMobileOpen = React.useCallback(() => {
    setMobileOpen((prev) => !prev)
  }, [setMobileOpen])

  const closeMobile = React.useCallback(() => {
    setMobileOpen(false)
  }, [setMobileOpen])

  // Keyboard shortcut listener: Cmd/Ctrl + B toggles desktop collapse
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "b" &&
        !event.shiftKey &&
        !event.altKey
      ) {
        event.preventDefault()
        toggleCollapsed()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleCollapsed])

  const value = React.useMemo<SidebarContextValue>(
    () => ({
      collapsed,
      setCollapsed,
      toggleCollapsed,
      mobileOpen,
      setMobileOpen,
      toggleMobileOpen,
      closeMobile,
      isMobileDrawer: false,
    }),
    [
      collapsed,
      setCollapsed,
      toggleCollapsed,
      mobileOpen,
      setMobileOpen,
      toggleMobileOpen,
      closeMobile,
    ]
  )

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  )
}

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  className?: string
  children?: React.ReactNode
}

function SidebarRoot({ className, children, ...props }: SidebarProps) {
  const parentContext = useSidebar()
  const { collapsed, mobileOpen, closeMobile } = parentContext

  // Inside the mobile drawer, the sidebar is NEVER collapsible (collapsed is always false)
  const mobileContextValue = React.useMemo<SidebarContextValue>(
    () => ({
      ...parentContext,
      collapsed: false,
      isMobileDrawer: true,
    }),
    [parentContext]
  )

  return (
    <>
      {/* Desktop Sidebar: Collapsible between w-64 and w-16 only on desktop (md+) */}
      <aside
        data-sidebar="desktop"
        data-collapsed={collapsed ? "" : undefined}
        aria-label="Sidebar"
        className={cn(
          "hidden h-full shrink-0 flex-col overflow-hidden border-r border-border bg-surface transition-all duration-200 ease-in-out select-none md:flex",
          collapsed ? "w-16" : "w-64",
          className
        )}
        {...props}
      >
        {children}
      </aside>

      {/* Mobile Drawer: Off-canvas drawer (never collapsible into a mini rail) */}
      <div
        data-sidebar="mobile-drawer"
        data-mobile-open={mobileOpen ? "" : undefined}
        className={cn(
          "fixed inset-0 z-50 transition-opacity duration-200 md:hidden",
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
      >
        {/* Backdrop using design system standard overlay pattern (bg-overlay/45, no blur) */}
        <div
          data-testid="sidebar-mobile-backdrop"
          aria-hidden="true"
          onClick={closeMobile}
          className="absolute inset-0 bg-overlay/45 transition-opacity duration-150 motion-reduce:transition-none"
        />

        {/* Off-canvas panel (strictly full-width w-72, never collapsible) */}
        <aside
          aria-label="Mobile Navigation"
          className={cn(
            "relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-2xl transition-transform duration-200 ease-in-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <SidebarContext.Provider value={mobileContextValue}>
            {children}
          </SidebarContext.Provider>
        </aside>
      </div>
    </>
  )
}

export interface SidebarHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  children?: React.ReactNode
}

function SidebarHeader({ className, children, ...props }: SidebarHeaderProps) {
  const { collapsed } = useSidebar()

  return (
    <div
      data-sidebar="header"
      className={cn(
        "flex h-14 shrink-0 items-center border-b border-border transition-all duration-200 sm:h-16",
        collapsed ? "justify-center px-1" : "justify-between px-3.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  className?: string
  children?: React.ReactNode
}

function SidebarNav({ className, children, ...props }: SidebarNavProps) {
  return (
    <nav
      data-sidebar="nav"
      className={cn(
        "min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3 focus:outline-none",
        className
      )}
      {...props}
    >
      {children}
    </nav>
  )
}

export interface SidebarItemProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children"
> {
  icon?: React.ReactNode
  label: React.ReactNode
  active?: boolean
  badge?: React.ReactNode
  className?: string
}

function SidebarItem({
  icon,
  label,
  active,
  badge,
  className,
  ...props
}: SidebarItemProps) {
  const { collapsed } = useSidebar()

  return (
    <Button
      variant="ghost"
      data-sidebar="item"
      data-active={active ? "" : undefined}
      aria-current={active ? "page" : undefined}
      title={typeof label === "string" ? label : undefined}
      className={cn(
        "group relative flex h-auto w-full items-center gap-3 rounded-lg py-2 text-left font-normal transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
        collapsed ? "justify-center px-2" : "px-3",
        active
          ? "bg-brand-soft font-semibold text-brand-text hover:bg-brand-soft hover:text-brand-text"
          : "text-text-muted hover:bg-bg hover:text-text",
        className
      )}
      {...props}
    >
      {icon && (
        <Typography
          as="span"
          className={cn(
            "flex shrink-0 items-center justify-center transition-colors",
            active ? "text-brand-text" : "text-text-muted group-hover:text-text"
          )}
          aria-hidden="true"
        >
          {icon}
        </Typography>
      )}
      {!collapsed && (
        <Typography
          as="span"
          variant="body-14"
          className="flex-1 truncate text-left tracking-tight"
        >
          {label}
        </Typography>
      )}
      {!collapsed && badge && (
        <Typography as="span" className="flex shrink-0 items-center">
          {badge}
        </Typography>
      )}
    </Button>
  )
}

export interface SidebarGroupProps {
  icon?: React.ReactNode
  label: React.ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  active?: boolean
  children: React.ReactNode
  className?: string
}

function SidebarGroup({
  icon,
  label,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  active,
  children,
  className,
}: SidebarGroupProps) {
  const { collapsed } = useSidebar()
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen

  const toggle = () => {
    const next = !isOpen
    if (!isControlled) {
      setUncontrolledOpen(next)
    }
    onOpenChange?.(next)
  }

  return (
    <div data-sidebar="group" className={cn("space-y-1", className)}>
      <Button
        variant="ghost"
        data-sidebar="group-trigger"
        aria-expanded={isOpen}
        title={typeof label === "string" ? label : undefined}
        onClick={toggle}
        className={cn(
          "group relative flex h-auto w-full items-center gap-3 rounded-lg py-2 text-left font-normal transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
          collapsed ? "justify-center px-2" : "px-3",
          active
            ? "bg-brand-soft font-semibold text-brand-text hover:bg-brand-soft hover:text-brand-text"
            : "text-text-muted hover:bg-bg hover:text-text"
        )}
      >
        {icon && (
          <Typography
            as="span"
            className={cn(
              "flex shrink-0 items-center justify-center transition-colors",
              active
                ? "text-brand-text"
                : "text-text-muted group-hover:text-text"
            )}
            aria-hidden="true"
          >
            {icon}
          </Typography>
        )}
        {!collapsed && (
          <>
            <Typography
              as="span"
              variant="body-14"
              className="flex-1 truncate text-left tracking-tight"
            >
              {label}
            </Typography>
            <Icon
              name="CaretDown"
              size="sm"
              aria-hidden={true}
              className={cn(
                "shrink-0 text-text-muted transition-transform duration-200 group-hover:text-text",
                isOpen && "rotate-180"
              )}
            />
          </>
        )}
      </Button>

      {/* Children disclosure - only shown when expanded */}
      {!collapsed && isOpen && (
        <div
          data-sidebar="group-content"
          className="relative ml-4 space-y-1 border-l border-border/70 py-1 pl-3"
        >
          {children}
        </div>
      )}
    </div>
  )
}

export interface SidebarSubItemProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children"
> {
  label: React.ReactNode
  active?: boolean
  badge?: React.ReactNode
  className?: string
}

function SidebarSubItem({
  label,
  active,
  badge,
  className,
  ...props
}: SidebarSubItemProps) {
  return (
    <Button
      variant="ghost"
      data-sidebar="sub-item"
      data-active={active ? "" : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-auto w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left font-normal transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
        active
          ? "bg-brand-soft/80 font-medium text-brand-text hover:bg-brand-soft hover:text-brand-text"
          : "text-text-muted hover:bg-bg hover:text-text",
        className
      )}
      {...props}
    >
      <Typography as="span" variant="body-14" className="truncate">
        {label}
      </Typography>
      {badge && (
        <Typography as="span" className="flex shrink-0 items-center">
          {badge}
        </Typography>
      )}
    </Button>
  )
}

export interface SidebarFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  children?: React.ReactNode
}

function SidebarFooter({ className, children, ...props }: SidebarFooterProps) {
  const { collapsed } = useSidebar()

  return (
    <div
      data-sidebar="footer"
      className={cn(
        "flex shrink-0 items-center border-t border-border p-3 transition-all duration-200",
        collapsed ? "justify-center px-1" : "justify-between",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface SidebarTriggerProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children"
> {
  /**
   * If true, only renders on mobile screens (< md).
   * Useful in Topbar to avoid duplicate collapse triggers on desktop.
   */
  mobileOnly?: boolean
}

/**
 * SidebarTrigger handles toggling across layouts:
 * - Inside mobile drawer: renders close '✕' button.
 * - On mobile (< md): renders hamburger menu button to open drawer.
 * - On desktop (md+): renders desktop collapse toggle button (hidden when collapsed, brand acts as toggle).
 */
function SidebarTrigger({
  mobileOnly = false,
  className,
  ...props
}: SidebarTriggerProps) {
  const {
    collapsed,
    toggleCollapsed,
    toggleMobileOpen,
    closeMobile,
    isMobileDrawer,
  } = useSidebar()

  // Inside mobile drawer: render close button
  if (isMobileDrawer) {
    return (
      <Button
        variant="ghost"
        size="sm"
        data-sidebar="mobile-close"
        aria-label="Close navigation menu"
        onClick={closeMobile}
        className={cn("size-8 p-0 text-text-muted hover:text-text", className)}
        {...props}
      >
        <Icon name="X" size="sm" />
      </Button>
    )
  }

  if (mobileOnly) {
    return (
      <Button
        variant="ghost"
        size="sm"
        data-sidebar="mobile-trigger"
        aria-label="Open navigation menu"
        onClick={toggleMobileOpen}
        className={cn(
          "size-8 p-0 text-text-muted hover:text-text md:hidden",
          className
        )}
        {...props}
      >
        <Icon name="Menu" size="sm" />
      </Button>
    )
  }

  // Adaptive trigger: renders hamburger on mobile (< md), collapse button on desktop (md+)
  return (
    <>
      {/* Mobile Trigger: Hamburger button (< md) */}
      <Button
        variant="ghost"
        size="sm"
        data-sidebar="mobile-trigger"
        aria-label="Open navigation menu"
        onClick={toggleMobileOpen}
        className={cn(
          "size-8 p-0 text-text-muted hover:text-text md:hidden",
          className
        )}
        {...props}
      >
        <Icon name="Menu" size="sm" />
      </Button>

      {/* Desktop Collapse Trigger: md+ only; hidden when already collapsed */}
      <Button
        variant="secondary"
        size="sm"
        data-sidebar="desktop-trigger"
        aria-label="Collapse sidebar"
        title="Collapse sidebar (⌘B)"
        onClick={toggleCollapsed}
        className={cn(
          "hidden size-8 p-0 text-text-muted hover:text-text md:inline-flex",
          collapsed && "md:hidden",
          className
        )}
        {...props}
      >
        <Icon name="SidebarSimple" size="sm" />
      </Button>
    </>
  )
}

export type SidebarMobileTriggerProps = Omit<
  React.ComponentProps<typeof Button>,
  "children"
>

/**
 * SidebarMobileTrigger is placed in the topbar on mobile (< md) to open the mobile drawer.
 * Never renders on desktop (hidden on md+).
 */
function SidebarMobileTrigger({
  className,
  ...props
}: SidebarMobileTriggerProps) {
  const { toggleMobileOpen } = useSidebar()

  return (
    <Button
      variant="ghost"
      size="sm"
      data-sidebar="mobile-trigger"
      aria-label="Open navigation menu"
      onClick={toggleMobileOpen}
      className={cn(
        "size-8 p-0 text-text-muted hover:text-text md:hidden",
        className
      )}
      {...props}
    >
      <Icon name="Menu" size="sm" />
    </Button>
  )
}

export interface SidebarBrandProps {
  /** Brand logo element (e.g. from design system Image or custom mark). */
  logo?: React.ReactNode
  /** Brand title or wordmark element. */
  title?: React.ReactNode
  /** Optional subtitle or workspace label (shown when expanded). */
  subtitle?: React.ReactNode
  className?: string
  id?: string
  style?: React.CSSProperties
  onClick?: React.MouseEventHandler<HTMLElement>
  children?: React.ReactNode
}

/**
 * SidebarBrand renders the brand identity.
 * - When expanded: shows logo + wordmark/title.
 * - When collapsed on desktop (web only): brand is the solitary toggle. On hover, displays the collapse icon overlay!
 */
function SidebarBrand({
  logo,
  title,
  subtitle,
  className,
  id,
  style,
  onClick,
}: SidebarBrandProps) {
  const { collapsed, toggleCollapsed } = useSidebar()

  // When collapsed on desktop: Brand is the solitary interactive element (no extra buttons!)
  if (collapsed) {
    return (
      <Button
        variant="ghost"
        data-sidebar="brand-collapsed-toggle"
        data-sidebar-collapsed-brand=""
        onClick={(e) => {
          onClick?.(e)
          toggleCollapsed()
        }}
        aria-label="Expand sidebar"
        title="Expand sidebar (⌘B)"
        id={id}
        style={style}
        className={cn(
          "group relative flex size-9 items-center justify-center rounded-xl p-0 transition-all duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-brand/40",
          className
        )}
      >
        {/* Brand logo (visible by default) */}
        <div className="flex size-full items-center justify-center transition-opacity duration-150 group-hover:opacity-0">
          {logo}
        </div>
        {/* On desktop hover: swaps to the collapse/expand icon! */}
        <div
          data-testid="sidebar-collapsed-hover-icon"
          className="absolute inset-0 flex items-center justify-center rounded-xl border border-border bg-bg text-text opacity-0 shadow-xs transition-opacity duration-150 group-hover:opacity-100"
        >
          <Icon name="SidebarSimple" size="sm" aria-hidden={true} />
        </div>
      </Button>
    )
  }

  // Expanded state (desktop or mobile drawer)
  return (
    <div
      data-sidebar="brand"
      id={id}
      style={style}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 overflow-hidden select-none",
        className
      )}
    >
      {logo && (
        <div className="flex shrink-0 items-center justify-center">{logo}</div>
      )}
      {(title || subtitle) && (
        <div className="flex min-w-0 flex-col">
          {title && (
            <div className="flex items-center truncate">
              {typeof title === "string" ? (
                <Typography
                  variant="body-14-medium"
                  color="text"
                  className="truncate font-semibold tracking-tight"
                >
                  {title}
                </Typography>
              ) : (
                title
              )}
            </div>
          )}
          {subtitle && (
            <Typography
              variant="caption-12"
              color="text-muted"
              className="truncate"
            >
              {subtitle}
            </Typography>
          )}
        </div>
      )}
    </div>
  )
}

export type SidebarComponent = typeof SidebarRoot & {
  Provider: typeof SidebarProvider
  Header: typeof SidebarHeader
  Brand: typeof SidebarBrand
  Nav: typeof SidebarNav
  Item: typeof SidebarItem
  Group: typeof SidebarGroup
  SubItem: typeof SidebarSubItem
  Footer: typeof SidebarFooter
  Trigger: typeof SidebarTrigger
  MobileTrigger: typeof SidebarMobileTrigger
}

export const Sidebar: SidebarComponent = Object.assign(SidebarRoot, {
  Provider: SidebarProvider,
  Header: SidebarHeader,
  Brand: SidebarBrand,
  Nav: SidebarNav,
  Item: SidebarItem,
  Group: SidebarGroup,
  SubItem: SidebarSubItem,
  Footer: SidebarFooter,
  Trigger: SidebarTrigger,
  MobileTrigger: SidebarMobileTrigger,
})

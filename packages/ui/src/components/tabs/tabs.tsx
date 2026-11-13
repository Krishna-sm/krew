import { Tabs as BaseTabs } from "@base-ui/react/tabs"
import type { TabsOrientation, TabsVariant } from "@krew/ui-shared/tabs"
import * as React from "react"

import { cn } from "../../lib/utils"

interface TabsContextValue {
  variant: TabsVariant
  orientation: TabsOrientation
}

const TabsContext = React.createContext<TabsContextValue>({
  variant: "line",
  orientation: "horizontal",
})

export interface TabsRootProps {
  value?: string | number
  defaultValue?: string | number
  onValueChange?: (value: string | number) => void
  orientation?: TabsOrientation
  variant?: TabsVariant
  className?: string
  children?: React.ReactNode
}

export function TabsRoot({
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  variant = "line",
  className,
  children,
}: TabsRootProps) {
  const contextValue = React.useMemo(
    () => ({ variant, orientation }),
    [variant, orientation]
  )

  return (
    <TabsContext.Provider value={contextValue}>
      <BaseTabs.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={
          onValueChange
            ? (val: unknown) => onValueChange(val as string | number)
            : undefined
        }
        orientation={orientation}
        className={cn(
          "flex flex-col",
          variant === "switcher" || variant === "pills" ? "w-fit" : "w-full",
          className
        )}
      >
        {children}
      </BaseTabs.Root>
    </TabsContext.Provider>
  )
}

const LIST_CLASSES: Record<TabsVariant, string> = {
  line: "flex items-center gap-6 border-b border-border bg-transparent w-full",
  section:
    "flex items-center gap-1 border-b border-border bg-bg px-3 pt-2 w-full",
  switcher:
    "inline-flex w-fit items-center gap-1 rounded-button bg-bg p-1 border border-border",
  pills: "inline-flex w-fit items-center gap-2 flex-wrap",
}

const TAB_CLASSES: Record<TabsVariant, string> = {
  line: cn(
    "relative inline-flex items-center justify-center gap-2 px-1 py-3 text-body-14 font-medium text-text-muted transition-colors select-none",
    "hover:text-text",
    "-mb-px border-b-2 border-transparent",
    "aria-selected:border-brand aria-selected:font-semibold aria-selected:text-text",
    "data-[active]:border-brand data-[active]:font-semibold data-[active]:text-text"
  ),
  section: cn(
    "inline-flex items-center justify-center gap-2 px-4 py-2.5 text-body-14 font-medium text-text-muted select-none",
    "transition-colors hover:text-text",
    "-mb-px rounded-t-button border border-b-0 border-transparent",
    "aria-selected:border-border aria-selected:border-b-surface aria-selected:bg-surface aria-selected:font-semibold aria-selected:text-text",
    "data-[active]:border-border data-[active]:border-b-surface data-[active]:bg-surface data-[active]:font-semibold data-[active]:text-text"
  ),
  switcher: cn(
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] px-3.5 text-body-14-medium text-text-muted select-none",
    "transition-all duration-150 hover:bg-surface/50 hover:text-text",
    "aria-selected:bg-brand-strong aria-selected:font-semibold aria-selected:text-surface aria-selected:shadow-xs",
    "data-[active]:bg-brand-strong data-[active]:font-semibold data-[active]:text-surface data-[active]:shadow-xs"
  ),
  pills: cn(
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-chip border px-3.5 text-body-14-medium transition-all select-none",
    "border-border bg-surface text-text-muted hover:border-text-muted/40 hover:bg-bg hover:text-text",
    "aria-selected:border-brand/40 aria-selected:bg-brand-soft aria-selected:font-semibold aria-selected:text-brand-strong",
    "data-[active]:border-brand/40 data-[active]:bg-brand-soft data-[active]:font-semibold data-[active]:text-brand-strong"
  ),
}

export interface TabsListProps {
  className?: string
  children?: React.ReactNode
  "aria-label"?: string
}

export function TabsList({
  className,
  children,
  "aria-label": ariaLabel,
}: TabsListProps) {
  const { variant, orientation } = React.useContext(TabsContext)

  return (
    <BaseTabs.List
      aria-label={ariaLabel}
      className={cn(
        orientation === "vertical" && "flex-col items-stretch",
        LIST_CLASSES[variant],
        className
      )}
    >
      {children}
    </BaseTabs.List>
  )
}

export interface TabsTabProps {
  value: string | number
  disabled?: boolean
  className?: string
  children?: React.ReactNode
}

export function TabsTab({
  value,
  disabled = false,
  className,
  children,
}: TabsTabProps) {
  const { variant } = React.useContext(TabsContext)

  return (
    <BaseTabs.Tab
      value={value}
      disabled={disabled}
      className={cn(
        "cursor-pointer transition-all duration-150 outline-none select-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        TAB_CLASSES[variant],
        className
      )}
    >
      {children}
    </BaseTabs.Tab>
  )
}

export interface TabsPanelProps {
  value: string | number
  className?: string
  children?: React.ReactNode
}

export function TabsPanel({ value, className, children }: TabsPanelProps) {
  return (
    <BaseTabs.Panel
      value={value}
      className={cn(
        "pt-4 outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
        className
      )}
    >
      {children}
    </BaseTabs.Panel>
  )
}

export interface TabsIndicatorProps {
  className?: string
}

export function TabsIndicator({ className }: TabsIndicatorProps) {
  return (
    <BaseTabs.Indicator
      className={cn("transition-all duration-200", className)}
    />
  )
}

export const TabsTrigger = TabsTab
export const TabsContent = TabsPanel

export const Tabs = Object.assign(TabsRoot, {
  Root: TabsRoot,
  List: TabsList,
  Tab: TabsTab,
  Trigger: TabsTab,
  Panel: TabsPanel,
  Content: TabsPanel,
  Indicator: TabsIndicator,
})

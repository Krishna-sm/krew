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
        className={cn("flex flex-col w-full", className)}
      >
        {children}
      </BaseTabs.Root>
    </TabsContext.Provider>
  )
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

  const listClasses: Record<TabsVariant, string> = {
    line: "flex items-center gap-6 border-b border-border bg-transparent w-full",
    section:
      "flex items-center gap-1 border-b border-border bg-bg px-3 pt-2 w-full",
    switcher:
      "inline-flex items-center gap-1 rounded-button bg-bg p-1 border border-border",
    pills: "inline-flex items-center gap-2 flex-wrap",
  }

  return (
    <BaseTabs.List
      aria-label={ariaLabel}
      className={cn(
        orientation === "vertical" && "flex-col items-stretch",
        listClasses[variant],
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

  const tabClasses: Record<TabsVariant, string> = {
    line: cn(
      "relative inline-flex items-center justify-center gap-2 py-3 px-1 text-body-14 text-text-muted font-medium transition-colors select-none",
      "hover:text-text",
      "-mb-px border-b-2 border-transparent",
      "aria-selected:border-brand-strong aria-selected:text-text aria-selected:font-medium",
      "data-[active]:border-brand-strong data-[active]:text-text data-[active]:font-medium"
    ),
    section: cn(
      "inline-flex items-center justify-center gap-2 px-4 py-2.5 text-body-14 text-text-muted select-none",
      "hover:text-text transition-colors",
      "rounded-t-button border border-transparent border-b-0 -mb-px",
      "aria-selected:bg-surface aria-selected:border-border aria-selected:border-b-surface aria-selected:text-text aria-selected:font-medium",
      "data-[active]:bg-surface data-[active]:border-border data-[active]:border-b-surface data-[active]:text-text data-[active]:font-medium"
    ),
    switcher: cn(
      "inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-[8px] text-caption-12-medium text-text-muted select-none",
      "hover:text-text transition-all duration-150 border border-transparent",
      "aria-selected:bg-surface aria-selected:text-text aria-selected:border-border aria-selected:font-medium aria-selected:shadow-xs",
      "data-[active]:bg-surface data-[active]:text-text data-[active]:border-border data-[active]:font-medium data-[active]:shadow-xs"
    ),
    pills: cn(
      "inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-chip border text-caption-12-medium transition-all select-none",
      "border-border bg-surface text-text-muted hover:text-text hover:bg-bg hover:border-text-muted/40",
      "aria-selected:bg-brand-strong aria-selected:text-surface dark:aria-selected:text-bg aria-selected:border-brand-strong aria-selected:font-medium",
      "data-[active]:bg-brand-strong data-[active]:text-surface dark:data-[active]:text-bg data-[active]:border-brand-strong data-[active]:font-medium"
    ),
  }

  return (
    <BaseTabs.Tab
      value={value}
      disabled={disabled}
      className={cn(
        "cursor-pointer outline-none transition-all duration-150 select-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
        tabClasses[variant],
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
        "pt-4 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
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

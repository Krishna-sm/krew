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
    line: "flex items-center gap-6 border-b border-border",
    section:
      "flex items-center gap-1 border-b border-border bg-bg/50 px-2 py-1",
    switcher:
      "inline-flex items-center gap-1 rounded-button bg-bg p-1 border border-border",
    pills: "inline-flex items-center gap-2",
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
      "relative py-2.5 px-1 text-body-14 text-text-muted hover:text-text",
      "data-selected:text-brand-text data-selected:font-semibold",
      "-mb-px border-b-2 border-transparent data-selected:border-brand"
    ),
    section: cn(
      "px-3 py-1.5 rounded-button text-body-14 text-text-muted hover:text-text",
      "data-selected:bg-surface data-selected:text-text data-selected:shadow-xs data-selected:font-semibold"
    ),
    switcher: cn(
      "px-3 py-1.5 rounded-[8px] text-caption-12-medium text-text-muted hover:text-text",
      "data-selected:bg-surface data-selected:text-text data-selected:shadow-xs data-selected:font-semibold"
    ),
    pills: cn(
      "px-3.5 py-1.5 rounded-chip text-body-14 text-text-muted hover:bg-surface hover:text-text",
      "data-selected:bg-brand-soft data-selected:text-brand-text data-selected:font-semibold"
    ),
  }

  return (
    <BaseTabs.Tab
      value={value}
      disabled={disabled}
      className={cn(
        "cursor-pointer outline-none transition-all duration-150 font-medium select-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1",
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
        "pt-4 outline-none focus-visible:ring-2 focus-visible:ring-brand",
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

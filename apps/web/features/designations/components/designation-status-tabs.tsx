"use client"

import { useT } from "@krew/locals/client"
import { Tabs } from "@krew/ui/components/tabs"

export type DesignationStatusTab = "active" | "archived"

export interface DesignationStatusTabsProps {
  value: DesignationStatusTab
  onValueChange: (value: DesignationStatusTab) => void
  variant?: "line" | "switcher" | "section" | "pills"
  className?: string
}

export function DesignationStatusTabs({
  value,
  onValueChange,
  variant = "switcher",
  className,
}: DesignationStatusTabsProps) {
  const { t } = useT()

  return (
    <Tabs
      value={value}
      onValueChange={(val) => onValueChange(val as DesignationStatusTab)}
      variant={variant}
      className={className ?? "w-fit"}
    >
      <Tabs.List aria-label="Designation status filter">
        <Tabs.Tab value="active">{t("designation.status.active")}</Tabs.Tab>
        <Tabs.Tab value="archived">{t("designation.status.archived")}</Tabs.Tab>
      </Tabs.List>
    </Tabs>
  )
}

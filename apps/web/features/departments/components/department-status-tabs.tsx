import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Tabs } from "@krew/ui/components/tabs"

export type DepartmentStatusTab = "active" | "archived"

export interface DepartmentStatusTabsProps {
  value: DepartmentStatusTab
  onValueChange: (value: DepartmentStatusTab) => void
  activeCount?: number
  archivedCount?: number
}

export function DepartmentStatusTabs({
  value,
  onValueChange,
  activeCount,
  archivedCount,
}: DepartmentStatusTabsProps) {
  const { t } = useT()

  return (
    <Tabs
      value={value}
      onValueChange={(val) => onValueChange(val as DepartmentStatusTab)}
      variant="switcher"
    >
      <Tabs.List aria-label="Department status filter">
        <Tabs.Tab value="active" className="flex items-center gap-2">
          <span>{t("department.status.active")}</span>
          {activeCount !== undefined && (
            <Badge
              variant="neutral"
              className="px-1.5 py-0 h-4 min-w-4 text-[10px]"
            >
              <Badge.Label>{activeCount}</Badge.Label>
            </Badge>
          )}
        </Tabs.Tab>
        <Tabs.Tab value="archived" className="flex items-center gap-2">
          <span>{t("department.status.archived")}</span>
          {archivedCount !== undefined && (
            <Badge
              variant="neutral"
              className="px-1.5 py-0 h-4 min-w-4 text-[10px]"
            >
              <Badge.Label>{archivedCount}</Badge.Label>
            </Badge>
          )}
        </Tabs.Tab>
      </Tabs.List>
    </Tabs>
  )
}

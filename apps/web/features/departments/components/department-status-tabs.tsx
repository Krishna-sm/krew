import { useT } from "@krew/locals/client"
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
}: DepartmentStatusTabsProps) {
  const { t } = useT()

  return (
    <Tabs
      value={value}
      onValueChange={(val) => onValueChange(val as DepartmentStatusTab)}
      variant="switcher"
    >
      <Tabs.List aria-label="Department status filter">
        <Tabs.Tab value="active">
          <span>{t("department.status.active")}</span>
        </Tabs.Tab>
        <Tabs.Tab value="archived">
          <span>{t("department.status.archived")}</span>
        </Tabs.Tab>
      </Tabs.List>
    </Tabs>
  )
}

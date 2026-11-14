"use client"

import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { InputGroup } from "@krew/ui/components/input"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Tabs } from "@krew/ui/components/tabs"

export type EmployeeStatusTab = "active" | "archived"

export interface EmployeeFiltersProps {
  search: string
  onSearchChange: (search: string) => void
  status: EmployeeStatusTab
  onStatusChange: (status: EmployeeStatusTab) => void
  departmentId?: string
  onDepartmentChange: (departmentId?: string) => void
  designationId?: string
  onDesignationChange: (designationId?: string) => void
  roleId?: string
  onRoleChange: (roleId?: string) => void
  onClearFilters: () => void
  departments: Array<{ id: string; name: string }>
  designations: Array<{ id: string; name: string }>
  roles: Array<{ id: string; name: string }>
}

export function EmployeeFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  departmentId,
  onDepartmentChange,
  designationId,
  onDesignationChange,
  roleId,
  onRoleChange,
  onClearFilters,
  departments,
  designations,
  roles,
}: EmployeeFiltersProps) {
  const { t } = useT()

  const hasActiveFilters = Boolean(
    search || departmentId || designationId || roleId || status !== "active"
  )

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="w-fit">
        <Tabs
          value={status}
          onValueChange={(val) => onStatusChange(val as EmployeeStatusTab)}
          variant="switcher"
        >
          <Tabs.List aria-label="Employee status filter">
            <Tabs.Tab value="active">{t("employee.status.active")}</Tabs.Tab>
            <Tabs.Tab value="archived">
              {t("employee.status.archived")}
            </Tabs.Tab>
          </Tabs.List>
        </Tabs>
      </div>

      <div className="flex w-full flex-col items-stretch justify-between gap-3 lg:flex-row lg:items-center">
        <div className="w-full sm:w-72">
          <InputGroup className="h-10">
            <InputGroup.Prefix>
              <Icon name="Search" size="sm" color="text-muted" />
            </InputGroup.Prefix>
            <InputGroup.Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("employee.searchPlaceholder")}
              className="text-body-14"
              data-testid="employee-search-input"
            />
            {search && (
              <InputGroup.Suffix>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSearchChange("")}
                  className="h-6 w-6 p-0 text-text-muted hover:text-text"
                  aria-label={t("employee.filters.clear")}
                >
                  <Icon name="X" size="sm" color="text-muted" />
                </Button>
              </InputGroup.Suffix>
            )}
          </InputGroup>
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-40">
            <Select
              value={departmentId || "all"}
              onValueChange={(val) =>
                onDepartmentChange(val === "all" ? undefined : val)
              }
              disabled={departments.length === 0}
              placeholder={t("employee.filters.all")}
              renderValue={(val) => {
                if (!val || val === "all") return t("employee.filters.all")
                return departments.find((d) => d.id === val)?.name ?? val
              }}
              triggerClassName="h-10 w-full"
              aria-label={t("employee.filters.department")}
            >
              <SelectOption value="all">
                {t("employee.filters.all")}
              </SelectOption>
              {departments.map((dept) => (
                <SelectOption key={dept.id} value={dept.id}>
                  {dept.name}
                </SelectOption>
              ))}
            </Select>
          </div>

          <div className="w-full sm:w-40">
            <Select
              value={designationId || "all"}
              onValueChange={(val) =>
                onDesignationChange(val === "all" ? undefined : val)
              }
              disabled={!departmentId || designations.length === 0}
              placeholder={t("employee.filters.all")}
              renderValue={(val) => {
                if (!val || val === "all") return t("employee.filters.all")
                return designations.find((d) => d.id === val)?.name ?? val
              }}
              triggerClassName="h-10 w-full"
              aria-label={t("employee.filters.designation")}
            >
              <SelectOption value="all">
                {t("employee.filters.all")}
              </SelectOption>
              {designations.map((desig) => (
                <SelectOption key={desig.id} value={desig.id}>
                  {desig.name}
                </SelectOption>
              ))}
            </Select>
          </div>

          <div className="w-full sm:w-40">
            <Select
              value={roleId || "all"}
              onValueChange={(val) =>
                onRoleChange(val === "all" ? undefined : val)
              }
              disabled={roles.length === 0}
              placeholder={t("employee.filters.allRoles")}
              renderValue={(val) => {
                if (!val || val === "all") return t("employee.filters.allRoles")
                return roles.find((r) => r.id === val)?.name ?? val
              }}
              triggerClassName="h-10 w-full"
              aria-label={t("employee.filters.role")}
            >
              <SelectOption value="all">
                {t("employee.filters.allRoles")}
              </SelectOption>
              {roles.map((r) => (
                <SelectOption key={r.id} value={r.id}>
                  {r.name}
                </SelectOption>
              ))}
            </Select>
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="shrink-0 self-end text-caption-12 text-text-muted hover:text-text sm:self-center"
              data-testid="clear-filters-btn"
            >
              <Icon name="X" size="sm" />
              {t("common.actions.discard")}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

"use client"

import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { InputGroup } from "@krew/ui/components/input"
import { Tabs } from "@krew/ui/components/tabs"

import type { DesignationStatusTab } from "./designation-status-tabs"

export type { DesignationStatusTab }

export interface DesignationFiltersProps {
  search: string
  onSearchChange: (search: string) => void
  status: DesignationStatusTab
  onStatusChange: (status: DesignationStatusTab) => void
  onClearFilters?: () => void
}

export function DesignationFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  onClearFilters,
}: DesignationFiltersProps) {
  const { t } = useT()

  const hasActiveFilters = Boolean(search || status !== "active")

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="w-fit">
        <Tabs
          value={status}
          onValueChange={(val) => onStatusChange(val as DesignationStatusTab)}
          variant="switcher"
        >
          <Tabs.List aria-label="Designation status filter">
            <Tabs.Tab value="active">{t("designation.status.active")}</Tabs.Tab>
            <Tabs.Tab value="archived">
              {t("designation.status.archived")}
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
              placeholder={t("designation.searchPlaceholder")}
              className="text-body-14"
              data-testid="designation-search-input"
            />
            {search && (
              <InputGroup.Suffix>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSearchChange("")}
                  className="h-6 w-6 p-0 text-text-muted hover:text-text"
                  aria-label={t("designation.actions.clearSearch")}
                >
                  <Icon name="X" size="sm" color="text-muted" />
                </Button>
              </InputGroup.Suffix>
            )}
          </InputGroup>
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          {hasActiveFilters && onClearFilters && (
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

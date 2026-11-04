"use client"

import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { InputGroup } from "@krew/ui/components/input"
import { Typography } from "@krew/ui/components/typography"

export interface DesignationHeaderProps {
  searchQuery: string
  onSearchChange: (search: string) => void
  onAddClick: () => void
  totalCount?: number
}

export function DesignationHeader({
  searchQuery,
  onSearchChange,
  onAddClick,
}: DesignationHeaderProps) {
  const { t } = useT()

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5">
          <Typography as="h1" variant="heading-20" color="text">
            {t("designation.title")}
          </Typography>
        </div>
        <Typography as="p" variant="body-14" color="text-muted">
          {t("designation.subtitle")}
        </Typography>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="w-full sm:w-64">
          <InputGroup className="h-10">
            <InputGroup.Prefix>
              <Icon name="Search" size="sm" color="text-muted" />
            </InputGroup.Prefix>
            <InputGroup.Input
              placeholder={t("designation.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="text-body-14"
            />
            {searchQuery && (
              <InputGroup.Suffix>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSearchChange("")}
                  className="h-6 w-6 p-0 text-text-muted hover:text-text"
                  aria-label={
                    t("designation.actions.clearSearch" as never) ||
                    "Clear search"
                  }
                >
                  <Icon name="X" size="sm" color="text-muted" />
                </Button>
              </InputGroup.Suffix>
            )}
          </InputGroup>
        </div>

        <HasPermission resource="designations" action="create" fallback={null}>
          <Button
            variant="primary"
            size="sm"
            onClick={onAddClick}
            className="h-10 px-4 font-medium whitespace-nowrap"
          >
            <Icon name="Plus" size="sm" color="surface" />
            {t("designation.actions.add")}
          </Button>
        </HasPermission>
      </div>
    </div>
  )
}

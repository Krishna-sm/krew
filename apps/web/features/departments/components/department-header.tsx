"use client"

import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"

import { HasPermission } from "@/lib/access-control"

export interface DepartmentHeaderProps {
  onAddClick: () => void
  searchQuery?: string
  onSearchChange?: (search: string) => void
  totalCount?: number
}

export function DepartmentHeader({ onAddClick }: DepartmentHeaderProps) {
  const { t } = useT()

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <Typography as="h1" variant="heading-20" color="text">
          {t("department.title")}
        </Typography>
        <Typography as="p" variant="body-14" color="text-muted">
          {t("department.subtitle")}
        </Typography>
      </div>

      <div className="flex items-center gap-2">
        <HasPermission resource="departments" action="create" fallback={null}>
          <Button
            variant="primary"
            size="sm"
            onClick={onAddClick}
            className="h-10 px-4 font-medium whitespace-nowrap"
            data-testid="create-department-btn"
          >
            <Icon name="Plus" size="sm" color="surface" />
            {t("common.actions.create")}
          </Button>
        </HasPermission>
      </div>
    </div>
  )
}

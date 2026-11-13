"use client"

import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"

export interface DesignationHeaderProps {
  onAddClick: () => void
}

export function DesignationHeader({ onAddClick }: DesignationHeaderProps) {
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

      <HasPermission resource="designations" action="create" fallback={null}>
        <Button
          variant="primary"
          size="sm"
          onClick={onAddClick}
          className="h-10 px-4 font-medium whitespace-nowrap"
        >
          <Icon name="Plus" size="sm" color="surface" />
          {t("common.actions.create")}
        </Button>
      </HasPermission>
    </div>
  )
}

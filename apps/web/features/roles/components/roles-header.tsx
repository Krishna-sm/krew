"use client"

import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"

import { HasPermission } from "@/lib/access-control"

export interface RolesHeaderProps {
  canEditRoles?: boolean
  onCreateRole?: () => void
}

export function RolesHeader({
  canEditRoles = true,
  onCreateRole,
}: RolesHeaderProps) {
  const { t } = useT()

  return (
    <div className="flex flex-col gap-4 border-b border-border bg-transparent px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <Typography as="h1" variant="heading-20" color="text">
          {t("role.title")}
        </Typography>
        <Typography as="p" variant="body-14" color="text-muted">
          {t("role.subtitle")}
        </Typography>
      </div>

      <HasPermission resource="roles" action="edit" fallback={null}>
        {canEditRoles && onCreateRole && (
          <Button
            variant="primary"
            size="sm"
            onClick={onCreateRole}
            className="gap-1.5"
            data-testid="role-create-button"
          >
            <Icon name="Plus" size="sm" color="surface" />
            <Typography variant="body-14-medium">
              {t("common.actions.create")}
            </Typography>
          </Button>
        )}
      </HasPermission>
    </div>
  )
}

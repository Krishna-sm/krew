"use client"

import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"

export interface RolesHeaderProps {
  isDirty: boolean
  changedCount: number
  isApplying: boolean
  onDiscard: () => void
  onOpenReview: () => void
  canEditRoles?: boolean
  onCreateRole?: () => void
}

export function RolesHeader({
  isDirty,
  changedCount,
  isApplying,
  onDiscard,
  onOpenReview,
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
        {canEditRoles && (
          <div className="flex items-center gap-3">
            {isDirty && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDiscard}
                  disabled={isApplying}
                >
                  <Typography variant="body-14-medium">
                    {t("role.discard")}
                  </Typography>
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onOpenReview}
                  disabled={isApplying}
                  className="gap-2"
                >
                  <Typography variant="body-14-medium">
                    {t("role.reviewChanges")}
                  </Typography>
                  <Badge variant="warning">{changedCount}</Badge>
                </Button>
              </>
            )}

            {onCreateRole && (
              <Button
                variant="primary"
                size="sm"
                onClick={onCreateRole}
                className="gap-1.5"
              >
                <Icon name="Plus" size="sm" color="surface" />
                <Typography variant="body-14-medium">
                  {t("role.createRole")}
                </Typography>
              </Button>
            )}
          </div>
        )}
      </HasPermission>
    </div>
  )
}

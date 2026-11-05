"use client"

import type { RoleSummaryResponse } from "@krew/contracts-access-control"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"

export interface RolesRailProps {
  roles: readonly RoleSummaryResponse[]
  selectedRoleId: string
  dirtyRoleIds: ReadonlySet<string>
  onSelectRole: (roleId: string) => void
  canCreateRole?: boolean
  onCreateRole?: () => void
}

export function RolesRail({
  roles,
  selectedRoleId,
  dirtyRoleIds,
  onSelectRole,
  canCreateRole = false,
  onCreateRole,
}: RolesRailProps) {
  const { t } = useT()

  return (
    <nav
      aria-label={t("role.title")}
      className="flex w-full flex-col gap-1.5 overflow-y-auto border-b border-border bg-transparent p-4 md:w-72 md:shrink-0 md:border-b-0 md:border-r"
    >
      {canCreateRole && onCreateRole && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onCreateRole}
          className="mb-2 w-full justify-center gap-2"
        >
          <Icon name="Plus" size="sm" />
          <Typography as="span" variant="caption-12-medium">
            {t("role.createRole")}
          </Typography>
        </Button>
      )}
      {roles.map((role) => {
        const isSelected = role.id === selectedRoleId
        const isDraft = dirtyRoleIds.has(role.id)
        const memberCountText =
          role.memberCount === 1
            ? t("role.members", { count: role.memberCount })
            : t("role.membersPlural", { count: role.memberCount })

        return (
          <Button
            key={role.id}
            variant="ghost"
            onClick={() => onSelectRole(role.id)}
            className={`h-auto w-full flex-col items-start justify-start p-3 text-left transition-colors rounded-button ${
              isSelected
                ? "bg-brand-soft text-brand-text font-semibold hover:bg-brand-soft"
                : "text-text hover:bg-bg/60"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Typography
                  variant="body-14-medium"
                  color={isSelected ? "brand-text" : "text"}
                  className="truncate capitalize"
                >
                  {role.name.replace(/_/g, " ")}
                </Typography>
                {role.locked && (
                  <Icon
                    name="Lock"
                    size="sm"
                    color={isSelected ? "brand-text" : "text-muted"}
                    aria-label={t("role.locked")}
                  />
                )}
              </div>
              {isDraft && (
                <Badge variant="warning">{t("role.draftBadge")}</Badge>
              )}
            </div>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              {memberCountText}
            </Typography>
          </Button>
        )
      })}
    </nav>
  )
}

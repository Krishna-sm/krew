"use client"

import {
  ACTIONS,
  RESOURCES,
  scopesOf,
  type Action,
  type Resource,
  type RoleSummaryResponse,
  type RuleSet,
} from "@krew/contracts-access-control"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Notice } from "@krew/ui/components/notice"
import { Switch } from "@krew/ui/components/switch"
import { Table } from "@krew/ui/components/table"
import { Typography } from "@krew/ui/components/typography"

export interface RoleResourceTableProps {
  role: RoleSummaryResponse | undefined
  rules: RuleSet
  canEditRoles: boolean
  onToggleAction: <R extends Resource>(
    roleId: string,
    resource: R,
    action: Action<R>,
    enabled: boolean
  ) => void
  onRenameRole?: () => void
  onDeleteRole?: () => void
}

export function RoleResourceTable({
  role,
  rules,
  canEditRoles,
  onToggleAction,
  onRenameRole,
  onDeleteRole,
}: RoleResourceTableProps) {
  const { t } = useT()

  if (!role) {
    return null
  }

  const isLocked = role.locked
  const isEditable = !isLocked && canEditRoles

  const roleTitle = role.name.replace(/_/g, " ")
  const memberCountText =
    role.memberCount === 1
      ? t("role.members", { count: role.memberCount })
      : t("role.membersPlural", { count: role.memberCount })

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Typography
              as="h2"
              variant="heading-20"
              color="text"
              className="capitalize"
            >
              {roleTitle}
            </Typography>
            {isLocked && (
              <Icon
                name="Lock"
                size="sm"
                color="text-muted"
                aria-label={t("role.locked")}
              />
            )}
            <Badge variant="neutral">{memberCountText}</Badge>
          </div>

          {!isLocked && canEditRoles && (
            <div className="flex items-center gap-2">
              {onRenameRole && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onRenameRole}
                  className="gap-1.5"
                  data-testid="role-edit-button"
                >
                  <Icon name="PencilSimple" size="sm" />
                  <Typography as="span" variant="caption-12-medium">
                    {t("common.actions.edit")}
                  </Typography>
                </Button>
              )}
              {onDeleteRole && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={onDeleteRole}
                  data-testid="role-delete-button"
                >
                  <Typography as="span" variant="caption-12-medium">
                    {t("common.actions.delete")}
                  </Typography>
                </Button>
              )}
            </div>
          )}
        </div>

        {isLocked ? (
          <Notice
            variant="info"
            title={t("role.locked")}
            description={t("role.lockedNotice")}
          />
        ) : (
          <Typography as="p" variant="body-14" color="text-muted">
            {t("role.unlockedNotice")}
          </Typography>
        )}
      </div>

      <div className="flex flex-col gap-8">
        {RESOURCES.map((resource) => {
          const resourceActions = ACTIONS[resource]
          const resourceTitle = t(
            `role.resources.${resource}` as "role.resources.departments"
          )

          return (
            <div key={resource} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Typography as="h3" variant="subhead-16" color="text">
                  {resourceTitle}
                </Typography>
              </div>

              <Table bordered={true} density="normal">
                <Table.Header>
                  <Table.Row>
                    <Table.Head align="left">
                      {t("role.table.action")}
                    </Table.Head>
                    <Table.Head align="right">
                      {t("role.table.permission")}
                    </Table.Head>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {resourceActions.map((action) => {
                    const scopes = scopesOf(rules, resource, action as never)
                    const isGranted = scopes.includes("all")
                    const actionLabel = t(
                      `role.table.actions.${action}` as "role.table.actions.view"
                    )

                    return (
                      <Table.Row key={action}>
                        <Table.Cell align="left">
                          <Typography variant="body-14-medium" color="text">
                            {actionLabel}
                          </Typography>
                        </Table.Cell>
                        <Table.Cell align="right">
                          <div className="flex justify-end">
                            <Switch
                              checked={isGranted}
                              disabled={!isEditable}
                              onCheckedChange={(checked) =>
                                onToggleAction(
                                  role.id,
                                  resource,
                                  action as never,
                                  checked
                                )
                              }
                              aria-label={`${resourceTitle} ${actionLabel}`}
                            />
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    )
                  })}
                </Table.Body>
              </Table>
            </div>
          )
        })}
      </div>
    </div>
  )
}

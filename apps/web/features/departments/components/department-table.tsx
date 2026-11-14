"use client"

import type { DepartmentSummaryResponse } from "@krew/contracts-department"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import {
  DataTable,
  type Column,
  type DataTableLoadMore,
} from "@krew/ui/components/data-table"
import { Icon } from "@krew/ui/components/icon"
import { Popover } from "@krew/ui/components/popover"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

import { Avatar } from "../../../components/avatar"

export interface DepartmentTableProps {
  departments: DepartmentSummaryResponse[]
  mobileDepartments?: DepartmentSummaryResponse[]
  isLoading?: boolean
  onEdit: (department: DepartmentSummaryResponse) => void
  onArchive: (department: DepartmentSummaryResponse) => void
  onDelete?: (department: DepartmentSummaryResponse) => void
  onUnarchive?: (department: DepartmentSummaryResponse) => void
  onTransferMembers?: (department: DepartmentSummaryResponse) => void
  onViewMembers?: (department: DepartmentSummaryResponse) => void
  onRowClick?: (department: DepartmentSummaryResponse) => void
  loadMore?: DataTableLoadMore
}

interface DepartmentRowActionsProps {
  department: DepartmentSummaryResponse
  onEdit: (department: DepartmentSummaryResponse) => void
  onArchive: (department: DepartmentSummaryResponse) => void
  onDelete?: (department: DepartmentSummaryResponse) => void
  onTransferMembers?: (department: DepartmentSummaryResponse) => void
}

function DepartmentRowActions({
  department,
  onEdit,
  onArchive,
  onDelete,
  onTransferMembers,
}: DepartmentRowActionsProps) {
  const { t } = useT()
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="size-8 cursor-pointer"
          onClick={(e) => e.stopPropagation()}
          aria-label={t("department.actions.moreOptions", {
            name: department.name,
          })}
        >
          <Icon name="DotsThreeVertical" size="sm" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={4}>
          <Popover.Popup
            showPlacement={false}
            className="z-50 flex min-w-36 flex-col gap-0.5 rounded-button border border-border bg-surface p-1 shadow-lg outline-none"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpen(false)
                onEdit(department)
              }}
              className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-text hover:bg-bg"
            >
              <Icon name="PencilSimple" size="sm" color="text-muted" />
              {t("common.actions.edit")}
            </Button>

            {department.memberCount > 0 && onTransferMembers && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false)
                  onTransferMembers(department)
                }}
                className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-text hover:bg-bg"
              >
                <Icon name="UsersThree" size="sm" color="text-muted" />
                {t("common.actions.transfer")}
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpen(false)
                onArchive(department)
              }}
              className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-status-rejected hover:bg-status-rejected-bg"
            >
              <Icon name="XCircle" size="sm" className="text-status-rejected" />
              {t("common.actions.archive")}
            </Button>

            {onDelete && (
              <HasPermission
                resource="departments"
                action="delete"
                fallback={null}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOpen(false)
                    onDelete(department)
                  }}
                  className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-status-rejected hover:bg-status-rejected-bg"
                  data-testid="department-delete-button"
                >
                  <Icon
                    name="Trash"
                    size="sm"
                    className="text-status-rejected"
                  />
                  {t("common.actions.delete")}
                </Button>
              </HasPermission>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover>
  )
}

export function DepartmentTable({
  departments,
  mobileDepartments,
  isLoading = false,
  onEdit,
  onArchive,
  onDelete,
  onUnarchive,
  onTransferMembers,
  onViewMembers,
  onRowClick,
  loadMore,
}: DepartmentTableProps) {
  const { t } = useT()

  const handleRowClick = React.useCallback(
    (dept: DepartmentSummaryResponse) => {
      onRowClick?.(dept)
    },
    [onRowClick]
  )

  const columns: Column<DepartmentSummaryResponse>[] = React.useMemo(
    () => [
      {
        id: "name",
        header: t("department.table.name"),
        minWidth: 200,
        grow: true,
        skeleton: "line",
        cell: (dept) => (
          <Typography
            as="span"
            variant="body-14-medium"
            color="text"
            className="capitalize"
          >
            {dept.name}
          </Typography>
        ),
      },
      {
        id: "code",
        header: t("department.table.code"),
        minWidth: 90,
        skeleton: "line",
        cell: (dept) => (
          <Typography
            as="span"
            variant="body-14"
            color="text-muted"
            className="font-mono"
          >
            {dept.code}
          </Typography>
        ),
      },
      {
        id: "lead",
        header: t("department.table.lead"),
        minWidth: 180,
        skeleton: "avatar",
        cell: (dept) =>
          dept.lead ? (
            <div className="flex items-center gap-2">
              <Avatar name={dept.lead.name} src={dept.lead.image} size="xs" />
              <div className="flex flex-col">
                <Typography as="span" variant="caption-12-medium" color="text">
                  {dept.lead.name}
                </Typography>
                <Typography as="span" variant="caption-12" color="text-muted">
                  {dept.lead.email}
                </Typography>
              </div>
            </div>
          ) : (
            <Typography
              as="span"
              variant="caption-12"
              color="text-muted"
              className="italic"
            >
              {t("department.table.noLead")}
            </Typography>
          ),
      },
      {
        id: "members",
        header: t("department.table.members"),
        minWidth: 80,
        numeric: true,
        skeleton: "line",
        cell: (dept) => {
          if (onViewMembers) {
            return (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  onViewMembers(dept)
                }}
                className="h-auto px-1.5 py-0.5 text-body-14 font-medium text-text hover:text-brand-text"
              >
                {dept.memberCount}
              </Button>
            )
          }

          return (
            <Typography as="span" variant="body-14-medium" color="text">
              {dept.memberCount}
            </Typography>
          )
        },
      },
      {
        id: "status",
        header: t("department.table.status"),
        minWidth: 110,
        skeleton: "pill",
        cell: (dept) => {
          const isArchived = Boolean(dept.archivedAt)
          return isArchived ? (
            <Badge variant="neutral">
              <Badge.Dot />
              <Badge.Label>{t("department.status.archived")}</Badge.Label>
            </Badge>
          ) : (
            <Badge variant="success">
              <Badge.Dot />
              <Badge.Label>{t("department.status.active")}</Badge.Label>
            </Badge>
          )
        },
      },
      {
        id: "actions",
        header: t("department.table.actions"),
        minWidth: 110,
        numeric: true,
        skeleton: "actions",
        cell: (dept) => {
          const isArchived = Boolean(dept.archivedAt)
          if (isArchived) {
            return onUnarchive ? (
              <div className="flex items-center justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onUnarchive(dept)
                  }}
                  aria-label={`${t("department.actions.unarchive")} ${dept.name}`}
                  className="h-8 px-2.5 text-caption-12-medium text-brand-text hover:bg-brand-soft"
                >
                  <Icon name="ArrowsClockwise" size="sm" />
                  {t("common.actions.restore")}
                </Button>
              </div>
            ) : null
          }

          return (
            <div className="flex items-center justify-end">
              <DepartmentRowActions
                department={dept}
                onEdit={onEdit}
                onArchive={onArchive}
                onDelete={onDelete}
                onTransferMembers={onTransferMembers}
              />
            </div>
          )
        },
      },
    ],
    [
      t,
      onEdit,
      onArchive,
      onDelete,
      onUnarchive,
      onTransferMembers,
      onViewMembers,
    ]
  )

  const renderMobileCard = React.useCallback(
    (dept: DepartmentSummaryResponse) => {
      const isArchived = Boolean(dept.archivedAt)

      return (
        <div
          onClick={() => handleRowClick(dept)}
          className="hover:border-brand-border flex cursor-pointer flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-xs"
        >
          {/* Top row: Name, code, status, and 3-dot (if active) */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <Typography
                variant="body-14-medium"
                className="font-semibold text-text capitalize"
              >
                {dept.name}
              </Typography>
              <Typography
                variant="caption-12"
                className="font-mono text-text-muted"
              >
                {dept.code}
              </Typography>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {isArchived ? (
                <Badge variant="neutral">
                  <Badge.Dot />
                  <Badge.Label>{t("department.status.archived")}</Badge.Label>
                </Badge>
              ) : (
                <Badge variant="success">
                  <Badge.Dot />
                  <Badge.Label>{t("department.status.active")}</Badge.Label>
                </Badge>
              )}

              {!isArchived && (
                <DepartmentRowActions
                  department={dept}
                  onEdit={onEdit}
                  onArchive={onArchive}
                  onDelete={onDelete}
                  onTransferMembers={onTransferMembers}
                />
              )}
            </div>
          </div>

          {/* Middle: Lead & Members count without text */}
          <div className="flex items-center justify-between border-y border-border/60 py-2 text-body-14 text-text">
            <div>
              {dept.lead ? (
                <div className="flex items-center gap-2">
                  <Avatar
                    name={dept.lead.name}
                    src={dept.lead.image}
                    size="xs"
                  />
                  <Typography variant="caption-12" className="text-text">
                    {dept.lead.name}
                  </Typography>
                </div>
              ) : (
                <Typography
                  variant="caption-12"
                  className="text-text-muted italic"
                >
                  {t("department.table.noLead")}
                </Typography>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <Typography variant="caption-12" className="text-text-muted">
                {t("department.table.members")}
              </Typography>
              <Typography
                variant="caption-12-medium"
                className="font-semibold text-text"
              >
                {dept.memberCount}
              </Typography>
            </div>
          </div>

          {/* Bottom row: Restore button for archived only */}
          {isArchived && onUnarchive && (
            <div className="flex items-center justify-end pt-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  onUnarchive(dept)
                }}
                className="h-8 px-2.5 text-caption-12-medium text-brand-text hover:bg-brand-soft"
              >
                <Icon name="ArrowsClockwise" size="sm" />
                {t("common.actions.restore")}
              </Button>
            </div>
          )}
        </div>
      )
    },
    [
      t,
      onEdit,
      onArchive,
      onDelete,
      onUnarchive,
      onTransferMembers,
      handleRowClick,
    ]
  )

  const emptyState = (
    <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-border bg-surface py-12">
      <div className="flex size-12 items-center justify-center rounded-button border border-border bg-bg text-text-muted">
        <Icon name="UsersThree" size="md" color="text-muted" />
      </div>
      <Typography as="span" variant="body-14-medium" color="text">
        {t("department.empty.title")}
      </Typography>
      <Typography as="span" variant="caption-12" color="text-muted">
        {t("department.empty.description")}
      </Typography>
    </div>
  )

  return (
    <DataTable<DepartmentSummaryResponse>
      label="Departments list"
      columns={columns}
      rows={departments}
      mobileRows={mobileDepartments}
      rowKey={(dept) => dept.id}
      status={isLoading ? "loading" : "ready"}
      skeletonRows={1}
      empty={emptyState}
      mobile={renderMobileCard}
      loadMore={loadMore}
      onRowClick={handleRowClick}
    />
  )
}

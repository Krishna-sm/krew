"use client"

import { HasPermission } from "@/lib/access-control"
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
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

export interface DesignationTableProps {
  designations: DesignationSummaryResponse[]
  mobileDesignations?: DesignationSummaryResponse[]
  isLoading?: boolean
  onEdit: (designation: DesignationSummaryResponse) => void
  onArchive: (designation: DesignationSummaryResponse) => void
  onUnarchive?: (designation: DesignationSummaryResponse) => void
  onTransferMembers?: (designation: DesignationSummaryResponse) => void
  loadMore?: DataTableLoadMore
}

interface DesignationRowActionsProps {
  designation: DesignationSummaryResponse
  onEdit: (designation: DesignationSummaryResponse) => void
  onArchive: (designation: DesignationSummaryResponse) => void
  onTransferMembers?: (designation: DesignationSummaryResponse) => void
}

function DesignationRowActions({
  designation,
  onEdit,
  onArchive,
  onTransferMembers,
}: DesignationRowActionsProps) {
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
          aria-label={t("designation.table.actions")}
        >
          <Icon name="DotsThreeVertical" size="sm" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={4}>
          <Popover.Popup
            showPlacement={false}
            className="z-50 min-w-36 rounded-button border border-border bg-surface p-1 shadow-lg outline-none flex flex-col gap-0.5"
          >
            <HasPermission
              resource="designations"
              action="edit"
              fallback={null}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false)
                  onEdit(designation)
                }}
                className="flex w-full items-center justify-start gap-2 h-9 px-3 text-caption-12-medium text-text hover:bg-bg rounded-[8px]"
              >
                <Icon name="PencilSimple" size="sm" color="text-muted" />
                {t("designation.actions.edit")}
              </Button>
            </HasPermission>

            {designation.headcount > 0 && onTransferMembers && (
              <HasPermission
                resource="designations"
                action="edit"
                fallback={null}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOpen(false)
                    onTransferMembers(designation)
                  }}
                  className="flex w-full items-center justify-start gap-2 h-9 px-3 text-caption-12-medium text-text hover:bg-bg rounded-[8px]"
                >
                  <Icon name="UsersThree" size="sm" color="text-muted" />
                  {t("designation.actions.transfer")}
                </Button>
              </HasPermission>
            )}

            <HasPermission
              resource="designations"
              action="archive"
              fallback={null}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false)
                  onArchive(designation)
                }}
                className="flex w-full items-center justify-start gap-2 h-9 px-3 text-caption-12-medium text-status-rejected hover:bg-status-rejected-bg rounded-[8px]"
              >
                <Icon
                  name="XCircle"
                  size="sm"
                  className="text-status-rejected"
                />
                {t("designation.actions.archive")}
              </Button>
            </HasPermission>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover>
  )
}

export function DesignationTable({
  designations,
  mobileDesignations,
  isLoading = false,
  onEdit,
  onArchive,
  onUnarchive,
  onTransferMembers,
  loadMore,
}: DesignationTableProps) {
  const { t } = useT()

  const columns: Column<DesignationSummaryResponse>[] = React.useMemo(
    () => [
      {
        id: "name",
        header: t("designation.table.name"),
        minWidth: 180,
        grow: true,
        skeleton: "line",
        cell: (desig) => (
          <Typography
            as="span"
            variant="body-14-medium"
            color="text"
            className="capitalize font-medium"
          >
            {desig.name}
          </Typography>
        ),
      },
      {
        id: "description",
        header: t("designation.table.description"),
        minWidth: 220,
        grow: 2,
        skeleton: "line",
        cell: (desig) =>
          desig.description ? (
            <Typography
              as="span"
              variant="body-14"
              color="text-muted"
              className="line-clamp-1"
            >
              {desig.description}
            </Typography>
          ) : (
            <Typography
              as="span"
              variant="caption-12"
              color="text-muted"
              className="italic"
            >
              {t("designation.table.noDescription")}
            </Typography>
          ),
      },
      {
        id: "headcount",
        header: t("designation.table.headcount"),
        minWidth: 100,
        numeric: true,
        skeleton: "line",
        cell: (desig) => (
          <Typography
            as="span"
            variant="body-14-medium"
            color="text"
            className="font-mono"
          >
            {desig.headcount}
          </Typography>
        ),
      },
      {
        id: "status",
        header: t("designation.table.status"),
        minWidth: 110,
        skeleton: "pill",
        cell: (desig) => {
          const isArchived = Boolean(desig.archivedAt)
          return isArchived ? (
            <Badge variant="neutral">
              <Badge.Dot />
              <Badge.Label>{t("designation.status.archived")}</Badge.Label>
            </Badge>
          ) : (
            <Badge variant="success">
              <Badge.Dot />
              <Badge.Label>{t("designation.status.active")}</Badge.Label>
            </Badge>
          )
        },
      },
      {
        id: "actions",
        header: t("designation.table.actions"),
        minWidth: 100,
        numeric: true,
        skeleton: "actions",
        cell: (desig) => {
          const isArchived = Boolean(desig.archivedAt)
          if (isArchived) {
            return onUnarchive ? (
              <HasPermission
                resource="designations"
                action="archive"
                fallback={null}
              >
                <div className="flex items-center justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onUnarchive(desig)
                    }}
                    className="h-8 px-2.5 text-caption-12-medium text-brand-text hover:bg-brand-soft"
                  >
                    <Icon name="ArrowsClockwise" size="sm" />
                    {t("designation.actions.unarchive")}
                  </Button>
                </div>
              </HasPermission>
            ) : null
          }

          return (
            <div className="flex items-center justify-end">
              <DesignationRowActions
                designation={desig}
                onEdit={onEdit}
                onArchive={onArchive}
                onTransferMembers={onTransferMembers}
              />
            </div>
          )
        },
      },
    ],
    [t, onEdit, onArchive, onUnarchive, onTransferMembers]
  )

  const renderMobileCard = React.useCallback(
    (desig: DesignationSummaryResponse) => {
      const isArchived = Boolean(desig.archivedAt)

      return (
        <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <Typography
                variant="body-14-medium"
                className="text-text font-semibold capitalize"
              >
                {desig.name}
              </Typography>
              {desig.description && (
                <Typography
                  variant="caption-12"
                  className="text-text-muted line-clamp-2"
                >
                  {desig.description}
                </Typography>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isArchived ? (
                <Badge variant="neutral">
                  <Badge.Dot />
                  <Badge.Label>{t("designation.status.archived")}</Badge.Label>
                </Badge>
              ) : (
                <Badge variant="success">
                  <Badge.Dot />
                  <Badge.Label>{t("designation.status.active")}</Badge.Label>
                </Badge>
              )}

              {!isArchived && (
                <DesignationRowActions
                  designation={desig}
                  onEdit={onEdit}
                  onArchive={onArchive}
                  onTransferMembers={onTransferMembers}
                />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-caption-12 text-text-muted border-t border-border/50 pt-2">
            <span>{t("designation.table.headcount")}</span>
            <span className="font-mono font-medium text-text">
              {desig.headcount}{" "}
              {desig.headcount === 1
                ? t("designation.table.employee")
                : t("designation.table.employeesPlural")}
            </span>
          </div>

          {isArchived && onUnarchive && (
            <HasPermission
              resource="designations"
              action="archive"
              fallback={null}
            >
              <div className="flex items-center justify-end pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onUnarchive(desig)
                  }}
                  className="h-8 px-2.5 text-caption-12-medium text-brand-text hover:bg-brand-soft"
                >
                  <Icon name="ArrowsClockwise" size="sm" />
                  {t("designation.actions.unarchive")}
                </Button>
              </div>
            </HasPermission>
          )}
        </div>
      )
    },
    [t, onEdit, onArchive, onUnarchive, onTransferMembers]
  )

  const emptyState = (
    <div className="flex flex-col items-center justify-center gap-2 py-12 rounded-card border border-border bg-surface">
      <div className="flex size-12 items-center justify-center rounded-button bg-bg text-text-muted border border-border">
        <Icon name="UsersThree" size="md" color="text-muted" />
      </div>
      <Typography as="span" variant="body-14-medium" color="text">
        {t("designation.empty.title")}
      </Typography>
      <Typography as="span" variant="caption-12" color="text-muted">
        {t("designation.empty.description")}
      </Typography>
    </div>
  )

  return (
    <DataTable<DesignationSummaryResponse>
      label="Designations list"
      columns={columns}
      rows={designations}
      mobileRows={mobileDesignations}
      rowKey={(desig) => desig.id}
      status={isLoading ? "loading" : "ready"}
      skeletonRows={1}
      empty={emptyState}
      mobile={renderMobileCard}
      loadMore={loadMore}
    />
  )
}

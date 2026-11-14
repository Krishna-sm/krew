"use client"

import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Checkbox } from "@krew/ui/components/checkbox"
import {
  DataTable,
  type Column,
  type DataTableLoadMore,
} from "@krew/ui/components/data-table"
import { EmptyState } from "@krew/ui/components/empty-state"
import { Icon } from "@krew/ui/components/icon"
import { Popover } from "@krew/ui/components/popover"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { Avatar } from "@/components/avatar"
import { HasPermission } from "@/lib/access-control"

export interface EmployeeTableProps {
  employees: EmployeeSummaryResponse[]
  mobileEmployees?: EmployeeSummaryResponse[]
  isLoading?: boolean
  selectedUserIds?: string[]
  onToggleSelectUser?: (id: string) => void
  onToggleSelectAll?: () => void
  onEdit: (employee: EmployeeSummaryResponse) => void
  onViewDetails: (employee: EmployeeSummaryResponse) => void
  onArchive?: (employee: EmployeeSummaryResponse) => void
  onDelete?: (employee: EmployeeSummaryResponse) => void
  onUnarchive?: (employee: EmployeeSummaryResponse) => void
  loadMore?: DataTableLoadMore
}

interface EmployeeRowActionsProps {
  employee: EmployeeSummaryResponse
  onEdit: (employee: EmployeeSummaryResponse) => void
  onViewDetails: (employee: EmployeeSummaryResponse) => void
  onArchive?: (employee: EmployeeSummaryResponse) => void
  onDelete?: (employee: EmployeeSummaryResponse) => void
  onUnarchive?: (employee: EmployeeSummaryResponse) => void
}

function EmployeeRowActions({
  employee,
  onEdit,
  onViewDetails,
  onArchive,
  onDelete,
  onUnarchive,
}: EmployeeRowActionsProps) {
  const { t } = useT()
  const [open, setOpen] = React.useState(false)

  if (employee.status === "archived") {
    return onUnarchive ? (
      <HasPermission resource="employees" action="archive" fallback={null}>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation()
            onUnarchive(employee)
          }}
          aria-label={`${t("common.actions.restore")} ${employee.name}`}
          className="h-8 px-2.5 text-caption-12-medium text-brand-text hover:bg-brand-soft"
        >
          <Icon name="ArrowsClockwise" size="sm" />
          {t("common.actions.restore")}
        </Button>
      </HasPermission>
    ) : null
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="size-8 cursor-pointer"
          onClick={(e) => e.stopPropagation()}
          aria-label={t("employee.actions.moreOptions", {
            name: employee.name,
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
                onViewDetails(employee)
              }}
              className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-text hover:bg-bg"
            >
              <Icon name="Eye" size="sm" color="text-muted" />
              {t("common.actions.open")}
            </Button>

            <HasPermission resource="employees" action="edit" fallback={null}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false)
                  onEdit(employee)
                }}
                className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-text hover:bg-bg"
              >
                <Icon name="PencilSimple" size="sm" color="text-muted" />
                {t("common.actions.edit")}
              </Button>
            </HasPermission>

            <HasPermission
              resource="employees"
              action="archive"
              fallback={null}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false)
                  onArchive?.(employee)
                }}
                className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-status-rejected hover:bg-status-rejected-bg/30"
              >
                <Icon name="XCircle" size="sm" color="status-rejected" />
                {t("common.actions.archive")}
              </Button>
            </HasPermission>

            {onDelete && (
              <HasPermission
                resource="employees"
                action="delete"
                fallback={null}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOpen(false)
                    onDelete(employee)
                  }}
                  className="flex h-9 w-full items-center justify-start gap-2 rounded-lg px-3 text-caption-12-medium text-status-rejected hover:bg-status-rejected-bg/30"
                  data-testid="employee-delete-button"
                >
                  <Icon name="Trash" size="sm" color="status-rejected" />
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

export function EmployeeTable({
  employees,
  mobileEmployees,
  isLoading = false,
  selectedUserIds = [],
  onToggleSelectUser,
  onToggleSelectAll,
  onEdit,
  onViewDetails,
  onArchive,
  onDelete,
  onUnarchive,
  loadMore,
}: EmployeeTableProps) {
  const { t } = useT()

  const columns = React.useMemo<Column<EmployeeSummaryResponse>[]>(
    () => [
      ...(onToggleSelectUser
        ? [
            {
              id: "select",
              header: (
                <Checkbox
                  checked={
                    employees.length > 0 &&
                    employees.every((e) => selectedUserIds.includes(e.id))
                  }
                  onCheckedChange={() => onToggleSelectAll?.()}
                  aria-label="Select all"
                />
              ),
              minWidth: 44,
              skeleton: "checkbox" as const,
              cell: (emp: EmployeeSummaryResponse) => (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center"
                >
                  <Checkbox
                    checked={selectedUserIds.includes(emp.id)}
                    onCheckedChange={() => onToggleSelectUser(emp.id)}
                    aria-label={`Select ${emp.name}`}
                  />
                </div>
              ),
            },
          ]
        : []),
      {
        id: "employee",
        header: t("employee.table.employee"),
        minWidth: 220,
        grow: true,
        cell: (emp) => (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar src={emp.image} name={emp.name} size="sm" />
            <div className="flex min-w-0 flex-col">
              <Typography
                as="span"
                variant="body-14-medium"
                color="text"
                className="truncate"
              >
                {emp.name}
              </Typography>
              <Typography
                as="span"
                variant="caption-12"
                color="text-muted"
                className="truncate"
              >
                {emp.email}
              </Typography>
            </div>
          </div>
        ),
      },
      {
        id: "phone",
        header: t("employee.table.phone"),
        minWidth: 140,
        cell: (emp) => (
          <Typography
            as="span"
            variant="body-14"
            color="text"
            className="whitespace-nowrap"
          >
            {emp.phoneNumber}
          </Typography>
        ),
      },
      {
        id: "department",
        header: t("employee.table.department"),
        minWidth: 150,
        cell: (emp) => (
          <Typography
            as="span"
            variant="body-14"
            color={emp.department ? "text" : "text-muted"}
            className="truncate"
          >
            {emp.department ?? t("employee.table.noDepartment")}
          </Typography>
        ),
      },
      {
        id: "designation",
        header: t("employee.table.designation"),
        minWidth: 150,
        cell: (emp) => (
          <Typography
            as="span"
            variant="body-14"
            color={emp.designation ? "text" : "text-muted"}
            className="truncate"
          >
            {emp.designation ?? t("employee.table.noDesignation")}
          </Typography>
        ),
      },
      {
        id: "role",
        header: t("employee.table.role"),
        minWidth: 100,
        cell: (emp) => (
          <Badge variant="neutral">
            <Badge.Label>{emp.role}</Badge.Label>
          </Badge>
        ),
      },
      {
        id: "status",
        header: t("employee.table.status"),
        minWidth: 100,
        cell: (emp) =>
          emp.status === "active" ? (
            <Badge variant="success">
              <Badge.Dot />
              <Badge.Label>{t("employee.status.active")}</Badge.Label>
            </Badge>
          ) : (
            <Badge variant="neutral">
              <Badge.Label>{t("employee.status.archived")}</Badge.Label>
            </Badge>
          ),
      },
      {
        id: "actions",
        header: "",
        minWidth: 80,
        cell: (emp) => (
          <div
            className="flex items-center justify-end"
            onClick={(e) => e.stopPropagation()}
          >
            <EmployeeRowActions
              employee={emp}
              onEdit={onEdit}
              onViewDetails={onViewDetails}
              onArchive={onArchive}
              onDelete={onDelete}
              onUnarchive={onUnarchive}
            />
          </div>
        ),
      },
    ],
    [
      t,
      employees,
      selectedUserIds,
      onToggleSelectUser,
      onToggleSelectAll,
      onEdit,
      onViewDetails,
      onArchive,
      onDelete,
      onUnarchive,
    ]
  )

  const emptyState = (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-8">
      <EmptyState
        variant="transparent"
        media="empty"
        title={t("employee.empty.title")}
        description={t("employee.empty.description")}
        testID="employee-empty-state"
      />
    </div>
  )

  const renderMobileCard = (emp: EmployeeSummaryResponse) => (
    <div
      key={emp.id}
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4"
      onClick={() => onViewDetails(emp)}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar src={emp.image} name={emp.name} size="md" />
          <div className="flex min-w-0 flex-col">
            <Typography
              as="span"
              variant="body-14-medium"
              color="text"
              className="truncate"
            >
              {emp.name}
            </Typography>
            <Typography
              as="span"
              variant="caption-12"
              color="text-muted"
              className="truncate"
            >
              {emp.email}
            </Typography>
          </div>
        </div>
        <Badge variant={emp.status === "active" ? "success" : "neutral"}>
          {emp.status === "active" && <Badge.Dot />}
          <Badge.Label>
            {emp.status === "active"
              ? t("employee.status.active")
              : t("employee.status.archived")}
          </Badge.Label>
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-border/50 pt-2 text-caption-12">
        <div>
          <Typography
            as="span"
            variant="caption-12"
            color="text-muted"
            className="block"
          >
            {t("employee.table.department")}
          </Typography>
          <Typography
            as="span"
            variant="caption-12-medium"
            color="text"
            className="block truncate"
          >
            {emp.department ?? t("employee.table.noDepartment")}
          </Typography>
        </div>
        <div>
          <Typography
            as="span"
            variant="caption-12"
            color="text-muted"
            className="block"
          >
            {t("employee.table.designation")}
          </Typography>
          <Typography
            as="span"
            variant="caption-12-medium"
            color="text"
            className="block truncate"
          >
            {emp.designation ?? t("employee.table.noDesignation")}
          </Typography>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/50 pt-2">
        <Badge variant="neutral">
          <Badge.Label>{emp.role}</Badge.Label>
        </Badge>
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {emp.status === "archived" ? (
            onUnarchive && (
              <HasPermission
                resource="employees"
                action="archive"
                fallback={null}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onUnarchive(emp)}
                  aria-label={`${t("common.actions.restore")} ${emp.name}`}
                  className="h-8 px-2.5 text-caption-12-medium text-brand-text hover:bg-brand-soft"
                >
                  <Icon name="ArrowsClockwise" size="sm" />
                  {t("common.actions.restore")}
                </Button>
              </HasPermission>
            )
          ) : (
            <>
              <HasPermission resource="employees" action="edit" fallback={null}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(emp)}
                  aria-label={t("common.actions.edit")}
                >
                  <Icon name="PencilSimple" size="sm" color="text-muted" />
                  {t("common.actions.edit")}
                </Button>
              </HasPermission>
              {onArchive && (
                <HasPermission
                  resource="employees"
                  action="archive"
                  fallback={null}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onArchive(emp)}
                    aria-label={t("common.actions.archive")}
                    className="text-status-rejected hover:bg-status-rejected-bg/30"
                  >
                    <Icon name="XCircle" size="sm" color="status-rejected" />
                    {t("common.actions.archive")}
                  </Button>
                </HasPermission>
              )}
              {onDelete && (
                <HasPermission
                  resource="employees"
                  action="delete"
                  fallback={null}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(emp)}
                    aria-label={t("common.actions.delete")}
                    className="text-status-rejected hover:bg-status-rejected-bg/30"
                  >
                    <Icon name="Trash" size="sm" color="status-rejected" />
                    {t("common.actions.delete")}
                  </Button>
                </HasPermission>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <DataTable<EmployeeSummaryResponse>
      label="Employees list"
      columns={columns}
      rows={employees}
      mobileRows={mobileEmployees}
      rowKey={(emp) => emp.id}
      status={isLoading ? "loading" : "ready"}
      skeletonRows={3}
      empty={emptyState}
      mobile={renderMobileCard}
      loadMore={loadMore}
      onRowClick={onViewDetails}
      rowSelected={(emp) => selectedUserIds.includes(emp.id)}
    />
  )
}

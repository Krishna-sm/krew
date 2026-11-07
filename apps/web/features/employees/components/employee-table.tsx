"use client"

import { Avatar } from "@/components/avatar"
import { HasPermission } from "@/lib/access-control"
import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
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

export interface EmployeeTableProps {
  employees: EmployeeSummaryResponse[]
  mobileEmployees?: EmployeeSummaryResponse[]
  isLoading?: boolean
  onEdit: (employee: EmployeeSummaryResponse) => void
  onViewDetails: (employee: EmployeeSummaryResponse) => void
  loadMore?: DataTableLoadMore
}

interface EmployeeRowActionsProps {
  employee: EmployeeSummaryResponse
  onEdit: (employee: EmployeeSummaryResponse) => void
  onViewDetails: (employee: EmployeeSummaryResponse) => void
}

function EmployeeRowActions({
  employee,
  onEdit,
  onViewDetails,
}: EmployeeRowActionsProps) {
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
            className="z-50 min-w-36 rounded-button border border-border bg-surface p-1 shadow-lg outline-none flex flex-col gap-0.5"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpen(false)
                onViewDetails(employee)
              }}
              className="flex w-full items-center justify-start gap-2 h-9 px-3 text-caption-12-medium text-text hover:bg-bg rounded-[8px]"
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
                className="flex w-full items-center justify-start gap-2 h-9 px-3 text-caption-12-medium text-text hover:bg-bg rounded-[8px]"
              >
                <Icon name="PencilSimple" size="sm" color="text-muted" />
                {t("common.actions.edit")}
              </Button>
            </HasPermission>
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
  onEdit,
  onViewDetails,
  loadMore,
}: EmployeeTableProps) {
  const { t } = useT()

  const columns = React.useMemo<Column<EmployeeSummaryResponse>[]>(
    () => [
      {
        id: "employee",
        header: t("employee.table.employee"),
        minWidth: 220,
        grow: true,
        cell: (emp) => (
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={emp.image} name={emp.name} size="sm" />
            <div className="flex flex-col min-w-0">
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
        minWidth: 60,
        cell: (emp) => (
          <div
            className="flex items-center justify-end"
            onClick={(e) => e.stopPropagation()}
          >
            <EmployeeRowActions
              employee={emp}
              onEdit={onEdit}
              onViewDetails={onViewDetails}
            />
          </div>
        ),
      },
    ],
    [t, onEdit, onViewDetails]
  )

  const emptyState = (
    <div className="flex flex-col flex-1 min-h-0 items-center justify-center p-8">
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
        <div className="flex items-center gap-3 min-w-0">
          <Avatar src={emp.image} name={emp.name} size="md" />
          <div className="flex flex-col min-w-0">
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

      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50 text-caption-12">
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
            className="truncate block"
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
            className="truncate block"
          >
            {emp.designation ?? t("employee.table.noDesignation")}
          </Typography>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border/50">
        <Badge variant="neutral">
          <Badge.Label>{emp.role}</Badge.Label>
        </Badge>
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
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
    />
  )
}

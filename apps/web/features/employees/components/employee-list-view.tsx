"use client"

import { HasPermission } from "@/lib/access-control"
import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import type { DataTableLoadMore } from "@krew/ui/components/data-table"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"
import { useRouter } from "next/navigation"
import * as React from "react"
import { EmployeeDetailModal } from "./employee-detail-modal"
import { EmployeeFilters, type EmployeeStatusTab } from "./employee-filters"
import { EmployeePagination } from "./employee-pagination"
import { EmployeeTable } from "./employee-table"

export interface EmployeeListViewProps {
  employees: EmployeeSummaryResponse[]
  mobileEmployees?: EmployeeSummaryResponse[]
  isLoading?: boolean
  search: string
  onSearchChange: (search: string) => void
  status: EmployeeStatusTab
  onStatusChange: (status: EmployeeStatusTab) => void
  departmentId?: string
  onDepartmentChange: (departmentId?: string) => void
  designationId?: string
  onDesignationChange: (designationId?: string) => void
  roleId?: string
  onRoleChange: (roleId?: string) => void
  onClearFilters: () => void
  page: number
  pageSize: number
  totalCount: number
  onPageChange: (page: number) => void
  departments: Array<{ id: string; name: string }>
  designations: Array<{ id: string; name: string }>
  roles: Array<{ id: string; name: string }>
  onEditEmployee?: (employee: EmployeeSummaryResponse) => void
  onArchive?: (employee: EmployeeSummaryResponse) => void
  onUnarchive?: (employee: EmployeeSummaryResponse) => void
  loadMore?: DataTableLoadMore
}

export function EmployeeListView({
  employees,
  mobileEmployees,
  isLoading = false,
  search,
  onSearchChange,
  status,
  onStatusChange,
  departmentId,
  onDepartmentChange,
  designationId,
  onDesignationChange,
  roleId,
  onRoleChange,
  onClearFilters,
  page,
  pageSize = DEFAULT_PAGE_SIZE,
  totalCount,
  onPageChange,
  departments,
  designations,
  roles,
  onEditEmployee,
  onArchive,
  onUnarchive,
  loadMore,
}: EmployeeListViewProps) {
  const { t } = useT()
  const router = useRouter()
  const [viewingEmployee, setViewingEmployee] =
    React.useState<EmployeeSummaryResponse | null>(null)

  const handleEdit = React.useCallback(
    (employee: EmployeeSummaryResponse) => {
      if (onEditEmployee) {
        onEditEmployee(employee)
      } else {
        router.push(`/employees/edit/${employee.id}`)
      }
    },
    [onEditEmployee, router]
  )

  return (
    <div className="flex flex-col gap-6 w-full p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <Typography as="h1" variant="heading-20" color="text">
            {t("employee.title")}
          </Typography>
          <Typography as="p" variant="body-14" color="text-muted">
            {t("employee.subtitle")}
          </Typography>
        </div>

        <HasPermission resource="employees" action="create" fallback={null}>
          <Button
            variant="primary"
            size="sm"
            onClick={() => router.push("/employees/add")}
            className="h-10 px-4 font-medium whitespace-nowrap"
            data-testid="create-employee-btn"
          >
            <Icon name="Plus" size="sm" color="surface" />
            {t("common.actions.create")}
          </Button>
        </HasPermission>
      </div>

      <EmployeeFilters
        search={search}
        onSearchChange={onSearchChange}
        status={status}
        onStatusChange={onStatusChange}
        departmentId={departmentId}
        onDepartmentChange={onDepartmentChange}
        designationId={designationId}
        onDesignationChange={onDesignationChange}
        roleId={roleId}
        onRoleChange={onRoleChange}
        onClearFilters={onClearFilters}
        departments={departments}
        designations={designations}
        roles={roles}
      />

      <div className="flex flex-col gap-4">
        <EmployeeTable
          employees={employees}
          mobileEmployees={mobileEmployees}
          isLoading={isLoading}
          onEdit={handleEdit}
          onViewDetails={(emp) => setViewingEmployee(emp)}
          onArchive={onArchive}
          onUnarchive={onUnarchive}
          loadMore={loadMore}
        />

        {totalCount > 0 && (
          <div className="max-sm:hidden w-full">
            <EmployeePagination
              page={page}
              pageSize={pageSize}
              totalItems={totalCount}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </div>

      <EmployeeDetailModal
        employee={viewingEmployee}
        open={Boolean(viewingEmployee)}
        onOpenChange={(open) => !open && setViewingEmployee(null)}
        onEdit={handleEdit}
        onArchive={onArchive}
        onUnarchive={onUnarchive}
      />
    </div>
  )
}

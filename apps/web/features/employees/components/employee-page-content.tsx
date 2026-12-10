"use client"

import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { isAbortError } from "@krew/infra/api-error"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import { useQuery } from "@tanstack/react-query"
import * as React from "react"

import { useDepartmentsQuery } from "@/features/departments/api"
import { useDesignationsQuery } from "@/features/designations/api"
import { rolesQuery } from "@/features/roles/api"
import { HasPermission } from "@/lib/access-control"

import {
  useArchiveEmployeeMutation,
  useDeleteEmployeeMutation,
  useEmployeesQuery,
  useUnarchiveEmployeeMutation,
} from "../api"
import { ArchiveEmployeeDialog } from "./archive-employee-dialog"
import { BulkUpdateScheduleDialog } from "./bulk-update-schedule-dialog"
import { DeleteEmployeeDialog } from "./delete-employee-dialog"
import type { EmployeeStatusTab } from "./employee-filters"
import { EmployeeListView } from "./employee-list-view"

export function EmployeePageContent() {
  const { t } = useT()
  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [status, setStatus] = React.useState<EmployeeStatusTab>("active")
  const [departmentId, setDepartmentId] = React.useState<string | undefined>()
  const [designationId, setDesignationId] = React.useState<string | undefined>()
  const [roleId, setRoleId] = React.useState<string | undefined>()
  const [page, setPage] = React.useState(1)
  const [archivingEmployee, setArchivingEmployee] =
    React.useState<EmployeeSummaryResponse | null>(null)
  const [deletingEmployee, setDeletingEmployee] =
    React.useState<EmployeeSummaryResponse | null>(null)
  const [selectedUserIds, setSelectedUserIds] = React.useState<string[]>([])
  const [bulkUpdateOpen, setBulkUpdateOpen] = React.useState(false)
  const pageSize = DEFAULT_PAGE_SIZE

  const archiveMutation = useArchiveEmployeeMutation()
  const unarchiveMutation = useUnarchiveEmployeeMutation()
  const deleteMutation = useDeleteEmployeeMutation()

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const employeesQuery = useEmployeesQuery({
    search: debouncedSearch.trim() || undefined,
    status,
    departmentId,
    designationId,
    roleId,
    page,
    pageSize,
  })

  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const designationsQuery = useDesignationsQuery(
    {
      includeArchived: true,
      departmentId,
    },
    Boolean(departmentId)
  )
  const roles = useQuery(rolesQuery())

  const departmentOptions = React.useMemo(
    () =>
      (departmentsQuery.data ?? []).map((d) => ({
        id: d.id,
        name: d.name,
      })),
    [departmentsQuery.data]
  )

  const designationOptions = React.useMemo(
    () =>
      (designationsQuery.data ?? []).map((d) => ({
        id: d.id,
        name: d.name,
      })),
    [designationsQuery.data]
  )

  const roleOptions = React.useMemo(
    () => (roles.data ?? []).map((r) => ({ id: r.id, name: r.name })),
    [roles.data]
  )

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setPage(1)
  }

  const handleDepartmentChange = (val?: string) => {
    setDepartmentId(val)
    setDesignationId(undefined)
    setPage(1)
  }

  const handleDesignationChange = (val?: string) => {
    setDesignationId(val)
    setPage(1)
  }

  const handleRoleChange = (val?: string) => {
    setRoleId(val)
    setPage(1)
  }

  const handleStatusChange = (val: EmployeeStatusTab) => {
    setStatus(val)
    setPage(1)
  }

  const handleClearFilters = () => {
    setSearch("")
    setDepartmentId(undefined)
    setDesignationId(undefined)
    setRoleId(undefined)
    setStatus("active")
    setSelectedUserIds([])
    setPage(1)
  }

  const handleToggleSelectUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const handleToggleSelectAll = () => {
    const allIds = (employeesQuery.data?.items ?? []).map((e) => e.id)
    setSelectedUserIds((prev) =>
      allIds.length > 0 && allIds.every((id) => prev.includes(id)) ? [] : allIds
    )
  }

  const handleArchiveConfirm = async (id: string, remark?: string) => {
    try {
      await archiveMutation.mutateAsync({ id, input: { remark } })
      toast.success(
        t("employee.notifications.archived", {
          name: archivingEmployee?.name ?? "",
        })
      )
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { code?: string; message?: string }
        toast.error(apiErr.message || t("employee.notifications.archiveFailed"))
      }
      throw err
    }
  }

  const handleUnarchive = async (emp: EmployeeSummaryResponse) => {
    try {
      await unarchiveMutation.mutateAsync(emp.id)
      toast.success(
        t("employee.notifications.restored", {
          name: emp.name,
        })
      )
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const apiErr = err as { code?: string; message?: string }
      toast.error(apiErr.message || t("employee.notifications.restoreFailed"))
    }
  }

  const handleDeleteConfirm = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id)
      toast.success(
        t("employee.notifications.deleted", {
          name: deletingEmployee?.name ?? "",
        })
      )
      setDeletingEmployee(null)
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { code?: string; message?: string }
        toast.error(
          apiErr.message ||
            t("employee.notifications.deleteFailed", {
              name: deletingEmployee?.name ?? "",
            })
        )
      }
      throw err
    }
  }

  return (
    <HasPermission
      resource="employees"
      action="view"
      fallback={
        <div className="p-6">
          <Typography as="h1" variant="heading-20" color="text">
            {t("employee.forbidden.title")}
          </Typography>
          <Typography as="p" variant="body-14" color="text-muted">
            {t("employee.forbidden.description")}
          </Typography>
        </div>
      }
    >
      <EmployeeListView
        employees={employeesQuery.data?.items ?? []}
        isLoading={employeesQuery.isLoading}
        search={search}
        onSearchChange={handleSearchChange}
        status={status}
        onStatusChange={handleStatusChange}
        departmentId={departmentId}
        onDepartmentChange={handleDepartmentChange}
        designationId={designationId}
        onDesignationChange={handleDesignationChange}
        roleId={roleId}
        onRoleChange={handleRoleChange}
        onClearFilters={handleClearFilters}
        page={page}
        pageSize={pageSize}
        totalCount={employeesQuery.data?.totalCount ?? 0}
        onPageChange={setPage}
        departments={departmentOptions}
        designations={designationOptions}
        roles={roleOptions}
        selectedUserIds={selectedUserIds}
        onToggleSelectUser={handleToggleSelectUser}
        onToggleSelectAll={handleToggleSelectAll}
        onBulkUpdateSchedule={() => setBulkUpdateOpen(true)}
        onArchive={setArchivingEmployee}
        onDelete={setDeletingEmployee}
        onUnarchive={handleUnarchive}
      />

      <BulkUpdateScheduleDialog
        open={bulkUpdateOpen}
        onOpenChange={setBulkUpdateOpen}
        selectedUserIds={selectedUserIds}
        onSuccess={() => setSelectedUserIds([])}
      />

      <ArchiveEmployeeDialog
        open={Boolean(archivingEmployee)}
        onOpenChange={(open) => !open && setArchivingEmployee(null)}
        employee={archivingEmployee}
        onConfirm={handleArchiveConfirm}
        isArchiving={archiveMutation.isPending}
      />

      <DeleteEmployeeDialog
        open={Boolean(deletingEmployee)}
        onOpenChange={(open) => !open && setDeletingEmployee(null)}
        employee={deletingEmployee}
        onConfirm={handleDeleteConfirm}
        isDeleting={deleteMutation.isPending}
      />
    </HasPermission>
  )
}

"use client"

import { isAbortError } from "@krew/infra/api-error"
import { formatDisplayDate } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { EmptyState } from "@krew/ui/components/empty-state"
import { Icon } from "@krew/ui/components/icon"
import { Notice } from "@krew/ui/components/notice"
import { Skeleton } from "@krew/ui/components/skeleton"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import * as React from "react"

import { Avatar } from "@/components/avatar"
import { useDepartmentsQuery } from "@/features/departments/api"
import { useDesignationsQuery } from "@/features/designations/api"
import { rolesQuery } from "@/features/roles/api"
import { HasPermission } from "@/lib/access-control"

import {
  useArchiveEmployeeMutation,
  useDeleteEmployeeMutation,
  useEmployeeQuery,
  useUnarchiveEmployeeMutation,
} from "../api"
import { ArchiveEmployeeDialog } from "./archive-employee-dialog"
import { DeleteEmployeeDialog } from "./delete-employee-dialog"
import { EmployeeScheduleSection } from "./employee-schedule-section"

export interface EmployeeDetailPageContentProps {
  id?: string
}

export function EmployeeDetailPageContent({
  id: propId,
}: EmployeeDetailPageContentProps = {}) {
  const { t } = useT()
  const router = useRouter()
  const params = useParams<{ id?: string }>()
  const id = propId ?? params?.id ?? ""

  const [showArchiveDialog, setShowArchiveDialog] = React.useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false)

  const employeeQuery = useEmployeeQuery(id)
  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const designationsQuery = useDesignationsQuery({ includeArchived: true })
  const roles = useQuery(rolesQuery())

  const archiveMutation = useArchiveEmployeeMutation()
  const unarchiveMutation = useUnarchiveEmployeeMutation()
  const deleteMutation = useDeleteEmployeeMutation()

  const departmentId = employeeQuery.data?.departmentId
  const designationId = employeeQuery.data?.designationId
  const roleId = employeeQuery.data?.roleId
  const archivedAt = employeeQuery.data?.archivedAt

  const departmentName = React.useMemo(() => {
    if (!departmentId) return null
    return (
      departmentsQuery.data?.find((d) => d.id === departmentId)?.name ?? null
    )
  }, [departmentsQuery.data, departmentId])

  const designationName = React.useMemo(() => {
    if (!designationId) return null
    return (
      designationsQuery.data?.find((d) => d.id === designationId)?.name ?? null
    )
  }, [designationsQuery.data, designationId])

  const roleName = React.useMemo(() => {
    if (!roleId) return null
    return roles.data?.find((r) => r.id === roleId)?.name ?? null
  }, [roles.data, roleId])

  const archivedDateText = React.useMemo(() => {
    if (!archivedAt) return ""
    return `${t("employee.detail.archived")}: ${formatDisplayDate(archivedAt)}`
  }, [archivedAt, t])

  const remarkLabelText = React.useMemo(
    () => `${t("employee.detail.remark")}: `,
    [t]
  )

  const handleBack = () => {
    router.push("/employees")
  }

  const handleArchiveConfirm = async (targetId: string, remark?: string) => {
    try {
      await archiveMutation.mutateAsync({ id: targetId, input: { remark } })
      toast.success(
        t("employee.notifications.archived", {
          name: employeeQuery.data?.name ?? "",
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

  const handleDeleteConfirm = async (targetId: string) => {
    try {
      await deleteMutation.mutateAsync(targetId)
      toast.success(
        t("employee.notifications.deleted", {
          name: employeeQuery.data?.name ?? "",
        })
      )
      setShowDeleteDialog(false)
      router.push("/employees")
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { code?: string; message?: string }
        toast.error(
          apiErr.message ||
            t("employee.notifications.deleteFailed", {
              name: employeeQuery.data?.name ?? "",
            })
        )
      }
      throw err
    }
  }

  const handleUnarchive = async () => {
    if (!employeeQuery.data) return
    try {
      await unarchiveMutation.mutateAsync(employeeQuery.data.id)
      toast.success(
        t("employee.notifications.restored", {
          name: employeeQuery.data.name,
        })
      )
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const apiErr = err as { code?: string; message?: string }
      toast.error(apiErr.message || t("employee.notifications.restoreFailed"))
    }
  }

  return (
    <HasPermission
      resource="employees"
      action="view"
      fallback={
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="w-full max-w-md">
            <Notice
              variant="danger"
              title={t("employee.forbidden.title")}
              description={t("employee.forbidden.description")}
            />
          </div>
        </div>
      }
    >
      <div className="flex min-h-0 w-full flex-1 flex-col gap-6 overflow-y-auto p-6">
        {employeeQuery.isLoading ? (
          <div className="w-full space-y-4">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-60 w-full" />
          </div>
        ) : employeeQuery.isError || !employeeQuery.data ? (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-6">
            <EmptyState
              variant="transparent"
              media="not-found"
              title={t("employee.notFound.title")}
              description={t("employee.notFound.description")}
              action={{
                children: t("common.actions.back"),
                onClick: handleBack,
                testID: "back-to-employees-btn",
              }}
              testID="employee-not-found-state"
            />
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                  className="h-9 w-9 shrink-0 p-0 text-text-muted hover:text-text"
                  aria-label={t("employee.title")}
                  data-testid="employee-detail-back"
                >
                  <Icon name="CaretLeft" size="md" color="text-muted" />
                </Button>
                <Typography as="h1" variant="heading-20" color="text">
                  {employeeQuery.data.name}
                </Typography>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {employeeQuery.data.archivedAt ? (
                  <HasPermission
                    resource="employees"
                    action="archive"
                    fallback={null}
                  >
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleUnarchive}
                      disabled={unarchiveMutation.isPending}
                    >
                      <Icon name="ArrowsClockwise" size="sm" />
                      {t("common.actions.restore")}
                    </Button>
                  </HasPermission>
                ) : (
                  <>
                    <HasPermission
                      resource="employees"
                      action="edit"
                      fallback={null}
                    >
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          router.push(
                            `/employees/${employeeQuery.data?.id}/edit`
                          )
                        }
                      >
                        <Icon name="PencilSimple" size="sm" />
                        {t("common.actions.edit")}
                      </Button>
                    </HasPermission>
                    <HasPermission
                      resource="employees"
                      action="archive"
                      fallback={null}
                    >
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setShowArchiveDialog(true)}
                      >
                        <Icon name="XCircle" size="sm" />
                        {t("common.actions.archive")}
                      </Button>
                    </HasPermission>
                    <HasPermission
                      resource="employees"
                      action="delete"
                      fallback={null}
                    >
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setShowDeleteDialog(true)}
                        data-testid="employee-detail-delete-btn"
                      >
                        <Icon name="Trash" size="sm" />
                        {t("common.actions.delete")}
                      </Button>
                    </HasPermission>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 sm:flex-row sm:items-center sm:gap-6">
              <Avatar
                src={employeeQuery.data.image}
                name={employeeQuery.data.name}
                size="lg"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <Typography
                  as="h2"
                  variant="heading-20"
                  color="text"
                  className="truncate"
                >
                  {employeeQuery.data.name}
                </Typography>
                <Typography
                  as="span"
                  variant="body-14"
                  color="text-muted"
                  className="truncate"
                >
                  {employeeQuery.data.email}
                </Typography>
                <div className="mt-2 flex items-center gap-2">
                  <Badge
                    variant={
                      employeeQuery.data.archivedAt ? "neutral" : "success"
                    }
                  >
                    {!employeeQuery.data.archivedAt && <Badge.Dot />}
                    <Badge.Label>
                      {employeeQuery.data.archivedAt
                        ? t("employee.status.archived")
                        : t("employee.status.active")}
                    </Badge.Label>
                  </Badge>
                  {roleName && (
                    <Badge variant="neutral">
                      <Badge.Label>{roleName}</Badge.Label>
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {employeeQuery.data.archivedAt && (
              <div className="space-y-2 rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-4">
                <div className="flex items-center gap-2">
                  <Icon name="XCircle" size="sm" color="status-rejected" />
                  <Typography
                    as="span"
                    variant="caption-12-medium"
                    color="status-rejected"
                  >
                    {archivedDateText}
                  </Typography>
                </div>
                {employeeQuery.data.remark && (
                  <div className="pl-6 text-caption-12 text-text">
                    <span className="font-medium text-text-muted">
                      {remarkLabelText}
                    </span>
                    <span>{employeeQuery.data.remark}</span>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4 rounded-card border border-border bg-surface p-6">
                <Typography
                  as="h3"
                  variant="caption-12-medium"
                  color="text-muted"
                  className="tracking-wider uppercase"
                >
                  {t("employee.detail.personalInfo")}
                </Typography>

                <div className="space-y-3">
                  <div>
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="block"
                    >
                      {t("employee.create.nameLabel")}
                    </Typography>
                    <Typography
                      as="span"
                      variant="body-14-medium"
                      color="text"
                      className="mt-0.5 block"
                    >
                      {employeeQuery.data.name}
                    </Typography>
                  </div>

                  <div>
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="block"
                    >
                      {t("employee.table.phone")}
                    </Typography>
                    <Typography
                      as="span"
                      variant="body-14"
                      color="text"
                      className="mt-0.5 block"
                    >
                      {employeeQuery.data.phoneNumber}
                    </Typography>
                  </div>

                  <div>
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="block"
                    >
                      {t("employee.create.emailLabel")}
                    </Typography>
                    <Typography
                      as="span"
                      variant="body-14"
                      color="text"
                      className="mt-0.5 block"
                    >
                      {employeeQuery.data.email}
                    </Typography>
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-card border border-border bg-surface p-6">
                <Typography
                  as="h3"
                  variant="caption-12-medium"
                  color="text-muted"
                  className="tracking-wider uppercase"
                >
                  {t("employee.detail.workInfo")}
                </Typography>

                <div className="space-y-3">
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
                      variant="body-14-medium"
                      color="text"
                      className="mt-0.5 block"
                    >
                      {departmentName ?? t("employee.table.noDepartment")}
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
                      variant="body-14-medium"
                      color="text"
                      className="mt-0.5 block"
                    >
                      {designationName ?? t("employee.table.noDesignation")}
                    </Typography>
                  </div>

                  <div>
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="block"
                    >
                      {t("employee.table.role")}
                    </Typography>
                    <Typography
                      as="span"
                      variant="body-14"
                      color="text"
                      className="mt-0.5 block"
                    >
                      {roleName ?? employeeQuery.data.roleId}
                    </Typography>
                  </div>

                  <div>
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="block"
                    >
                      {t("employee.detail.joined")}
                    </Typography>
                    <Typography
                      as="span"
                      variant="body-14"
                      color="text"
                      className="mt-0.5 block"
                    >
                      {formatDisplayDate(employeeQuery.data.createdAt)}
                    </Typography>
                  </div>
                </div>
              </div>
            </div>

            <EmployeeScheduleSection employeeId={employeeQuery.data.id} />

            <ArchiveEmployeeDialog
              open={showArchiveDialog}
              onOpenChange={setShowArchiveDialog}
              employee={{
                id: employeeQuery.data.id,
                name: employeeQuery.data.name,
                email: employeeQuery.data.email,
                phoneNumber: employeeQuery.data.phoneNumber,
                image: employeeQuery.data.image,
                departmentId: employeeQuery.data.departmentId,
                department: departmentName,
                designation: designationName,
                role: roleName ?? "employee",
                managerId: employeeQuery.data.managerId,
                directReportCount: employeeQuery.data.directReportCount,
                isActiveManager: employeeQuery.data.isActiveManager,
                isRootAccount: employeeQuery.data.isRootAccount,
                status: employeeQuery.data.archivedAt ? "archived" : "active",
                createdAt: employeeQuery.data.createdAt,
                archivedAt: employeeQuery.data.archivedAt,
              }}
              onConfirm={handleArchiveConfirm}
              isArchiving={archiveMutation.isPending}
            />

            <DeleteEmployeeDialog
              open={showDeleteDialog}
              onOpenChange={setShowDeleteDialog}
              employee={{
                id: employeeQuery.data.id,
                name: employeeQuery.data.name,
                email: employeeQuery.data.email,
                phoneNumber: employeeQuery.data.phoneNumber,
                image: employeeQuery.data.image,
                departmentId: employeeQuery.data.departmentId,
                department: departmentName,
                designation: designationName,
                role: roleName ?? "employee",
                managerId: employeeQuery.data.managerId,
                directReportCount: employeeQuery.data.directReportCount,
                isActiveManager: employeeQuery.data.isActiveManager,
                isRootAccount: employeeQuery.data.isRootAccount,
                status: employeeQuery.data.archivedAt ? "archived" : "active",
                createdAt: employeeQuery.data.createdAt,
                archivedAt: employeeQuery.data.archivedAt,
              }}
              onConfirm={handleDeleteConfirm}
              isDeleting={deleteMutation.isPending}
            />
          </>
        )}
      </div>
    </HasPermission>
  )
}

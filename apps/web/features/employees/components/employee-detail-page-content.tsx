"use client"

import { Avatar } from "@/components/avatar"
import { useDepartmentsQuery } from "@/features/departments/api"
import { useDesignationsQuery } from "@/features/designations/api"
import { rolesQuery } from "@/features/roles/api"
import { HasPermission } from "@/lib/access-control"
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
import {
  useArchiveEmployeeMutation,
  useEmployeeQuery,
  useUnarchiveEmployeeMutation,
} from "../api"
import { ArchiveEmployeeDialog } from "./archive-employee-dialog"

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

  const employeeQuery = useEmployeeQuery(id)
  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const designationsQuery = useDesignationsQuery({ includeArchived: true })
  const roles = useQuery(rolesQuery())

  const archiveMutation = useArchiveEmployeeMutation()
  const unarchiveMutation = useUnarchiveEmployeeMutation()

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
    return `${t("employee.detail.archived")}: ${new Date(
      archivedAt
    ).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    })}`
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
      const apiErr = err as { code?: string; message?: string }
      toast.error(apiErr.message || t("employee.notifications.archiveFailed"))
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
      <div className="flex flex-col flex-1 min-h-0 p-6 gap-6 w-full">
        {employeeQuery.isLoading ? (
          <div className="w-full space-y-4">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-60 w-full" />
          </div>
        ) : employeeQuery.isError || !employeeQuery.data ? (
          <div className="flex flex-col flex-1 min-h-0 items-center justify-center p-6">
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
            {/* Header row */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                  className="h-9 w-9 p-0 text-text-muted hover:text-text shrink-0"
                  aria-label={t("employee.title")}
                  data-testid="employee-detail-back"
                >
                  <Icon name="CaretLeft" size="md" color="text-muted" />
                </Button>
                <Typography as="h1" variant="heading-20" color="text">
                  {employeeQuery.data.name}
                </Typography>
              </div>

              <div className="flex items-center gap-3 shrink-0">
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
                  </>
                )}
              </div>
            </div>

            {/* Profile Hero Card */}
            <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 sm:flex-row sm:items-center sm:gap-6">
              <Avatar
                src={employeeQuery.data.image}
                name={employeeQuery.data.name}
                size="lg"
              />
              <div className="flex flex-col min-w-0 gap-1">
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
                <div className="flex items-center gap-2 mt-2">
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

            {/* Archive Audit Banner if archived */}
            {employeeQuery.data.archivedAt && (
              <div className="rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-4 space-y-2">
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

            {/* Detailed sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="rounded-card border border-border bg-surface p-6 space-y-4">
                <Typography
                  as="h3"
                  variant="caption-12-medium"
                  color="text-muted"
                  className="uppercase tracking-wider"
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
                      className="block mt-0.5"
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
                      className="block mt-0.5"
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
                      className="block mt-0.5"
                    >
                      {employeeQuery.data.email}
                    </Typography>
                  </div>
                </div>
              </div>

              {/* Organizational Details */}
              <div className="rounded-card border border-border bg-surface p-6 space-y-4">
                <Typography
                  as="h3"
                  variant="caption-12-medium"
                  color="text-muted"
                  className="uppercase tracking-wider"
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
                      className="block mt-0.5"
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
                      className="block mt-0.5"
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
                      className="block mt-0.5"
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
                      className="block mt-0.5"
                    >
                      {new Date(
                        employeeQuery.data.createdAt
                      ).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </Typography>
                  </div>
                </div>
              </div>
            </div>

            {/* Archive Employee Dialog */}
            <ArchiveEmployeeDialog
              open={showArchiveDialog}
              onOpenChange={setShowArchiveDialog}
              employee={{
                id: employeeQuery.data.id,
                name: employeeQuery.data.name,
                email: employeeQuery.data.email,
                phoneNumber: employeeQuery.data.phoneNumber,
                image: employeeQuery.data.image,
                department: departmentName,
                designation: designationName,
                role: roleName ?? "employee",
                status: employeeQuery.data.archivedAt ? "archived" : "active",
                createdAt: employeeQuery.data.createdAt,
                archivedAt: employeeQuery.data.archivedAt,
              }}
              onConfirm={handleArchiveConfirm}
              isArchiving={archiveMutation.isPending}
            />
          </>
        )}
      </div>
    </HasPermission>
  )
}

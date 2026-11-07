"use client"

import { Avatar } from "@/components/avatar"
import { HasPermission } from "@/lib/access-control"
import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"

export interface EmployeeDetailModalProps {
  employee: EmployeeSummaryResponse | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (employee: EmployeeSummaryResponse) => void
  onArchive?: (employee: EmployeeSummaryResponse) => void
  onUnarchive?: (employee: EmployeeSummaryResponse) => void
}

export function EmployeeDetailModal({
  employee,
  open,
  onOpenChange,
  onEdit,
  onArchive,
  onUnarchive,
}: EmployeeDetailModalProps) {
  const { t } = useT()

  if (!employee) return null

  const joinedDate = new Date(employee.createdAt).toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  )

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Content className="sm:w-md sm:min-w-md sm:max-w-lg">
        <Modal.Header>
          <Modal.Title>{t("employee.detail.title")}</Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="space-y-6 pt-2">
          {/* Header profile info */}
          <div className="flex items-center gap-4">
            <Avatar src={employee.image} name={employee.name} size="lg" />
            <div className="flex flex-col min-w-0">
              <Typography
                as="h2"
                variant="heading-20"
                color="text"
                className="truncate"
              >
                {employee.name}
              </Typography>
              <Typography
                as="span"
                variant="body-14"
                color="text-muted"
                className="truncate"
              >
                {employee.email}
              </Typography>
              <div className="flex items-center gap-2 mt-2">
                <Badge
                  variant={employee.status === "active" ? "success" : "neutral"}
                >
                  {employee.status === "active" && <Badge.Dot />}
                  <Badge.Label>
                    {employee.status === "active"
                      ? t("employee.status.active")
                      : t("employee.status.archived")}
                  </Badge.Label>
                </Badge>
                <Badge variant="neutral">
                  <Badge.Label>{employee.role}</Badge.Label>
                </Badge>
              </div>
            </div>
          </div>

          {/* Organizational details */}
          <div className="rounded-card border border-border bg-bg/50 p-4 space-y-4">
            <Typography
              as="h3"
              variant="caption-12-medium"
              color="text-muted"
              className="uppercase tracking-wider"
            >
              {t("employee.detail.workInfo")}
            </Typography>

            <div className="grid grid-cols-2 gap-4">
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
                  className="block"
                >
                  {employee.department ?? t("employee.table.noDepartment")}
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
                  className="block"
                >
                  {employee.designation ?? t("employee.table.noDesignation")}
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
                  className="block"
                >
                  {employee.phoneNumber}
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
                  className="block"
                >
                  {joinedDate}
                </Typography>
              </div>

              {employee.archivedAt && (
                <div>
                  <Typography
                    as="span"
                    variant="caption-12"
                    color="text-muted"
                    className="block"
                  >
                    {t("employee.detail.archived")}
                  </Typography>
                  <Typography
                    as="span"
                    variant="body-14"
                    color="status-rejected"
                    className="block"
                  >
                    {new Date(employee.archivedAt).toLocaleDateString(
                      undefined,
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      }
                    )}
                  </Typography>
                </div>
              )}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer className="flex items-center justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            {t("common.actions.close")}
          </Button>
          {employee.status === "archived" ? (
            onUnarchive && (
              <HasPermission
                resource="employees"
                action="archive"
                fallback={null}
              >
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onOpenChange(false)
                    onUnarchive(employee)
                  }}
                >
                  {t("common.actions.restore")}
                </Button>
              </HasPermission>
            )
          ) : (
            <>
              <HasPermission resource="employees" action="edit" fallback={null}>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    onOpenChange(false)
                    onEdit(employee)
                  }}
                >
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
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false)
                      onArchive(employee)
                    }}
                  >
                    {t("common.actions.archive")}
                  </Button>
                </HasPermission>
              )}
            </>
          )}
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

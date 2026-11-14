"use client"

import type { DepartmentSummaryResponse } from "@krew/contracts-department"
import { getErrorMessage } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Notice } from "@krew/ui/components/notice"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

export interface DeleteDepartmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department: DepartmentSummaryResponse | null
  onConfirm: (id: string) => Promise<void> | void
  onTransferClick?: (department: DepartmentSummaryResponse) => void
  isDeleting?: boolean
}

export function DeleteDepartmentDialog({
  open,
  onOpenChange,
  department,
  onConfirm,
  onTransferClick,
  isDeleting = false,
}: DeleteDepartmentDialogProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const hasMembers = (department?.memberCount ?? 0) > 0
  const departmentSubtitle = department
    ? `${department.name} (${department.code})`
    : ""

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleConfirm = async () => {
    if (!department || hasMembers || isDeleting) return
    setServerError(null)
    try {
      await onConfirm(department.id)
      handleClose(false)
    } catch (err: unknown) {
      setServerError(getErrorMessage(err, t("department.toast.deleteFailed")))
    }
  }

  if (!department) return null

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-lg sm:max-w-xl sm:min-w-lg">
        <Modal.Header>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-button bg-status-rejected-bg text-status-rejected">
              <Icon name="Trash" size="md" color="status-rejected" />
            </div>
            <div>
              <Modal.Title>{t("department.delete.title")}</Modal.Title>
              {departmentSubtitle ? (
                <Typography variant="caption-12" color="text-muted">
                  {departmentSubtitle}
                </Typography>
              ) : null}
            </div>
          </div>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="space-y-4">
          {serverError && (
            <div
              data-testid="delete-department-server-error"
              className="flex items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5 text-caption-12 text-status-rejected"
            >
              <Icon name="WarningCircle" size="sm" />
              <Typography
                as="span"
                variant="caption-12"
                color="status-rejected"
              >
                {serverError}
              </Typography>
            </div>
          )}

          {hasMembers ? (
            <div className="space-y-3">
              <Notice
                variant="warning"
                title={t("department.delete.title")}
                description={t("department.delete.hasMembersWarning", {
                  count: department.memberCount,
                })}
              />
              {onTransferClick && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    handleClose(false)
                    onTransferClick(department)
                  }}
                  className="w-full justify-center"
                >
                  <Icon name="UsersThree" size="sm" />
                  <Typography variant="body-14-medium">
                    {t("common.actions.transfer")}
                  </Typography>
                </Button>
              )}
            </div>
          ) : (
            <Typography as="p" variant="body-14" color="text-muted">
              {t("department.delete.description", {
                name: department.name,
              })}
            </Typography>
          )}
        </Modal.Body>

        <Modal.Footer className="border-t-0 pt-2 sm:pt-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleClose(false)}
            disabled={isDeleting}
          >
            <Typography variant="body-14-medium">
              {t("common.actions.cancel")}
            </Typography>
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={hasMembers || isDeleting}
          >
            <Typography variant="body-14-medium">
              {t("common.actions.delete")}
            </Typography>
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

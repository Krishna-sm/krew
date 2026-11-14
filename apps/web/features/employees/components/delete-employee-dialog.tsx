"use client"

import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { getErrorMessage } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

export interface DeleteEmployeeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: EmployeeSummaryResponse | null
  onConfirm: (id: string) => Promise<void> | void
  isDeleting?: boolean
}

export function DeleteEmployeeDialog({
  open,
  onOpenChange,
  employee,
  onConfirm,
  isDeleting = false,
}: DeleteEmployeeDialogProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleConfirm = async () => {
    if (!employee || isDeleting) return
    setServerError(null)
    try {
      await onConfirm(employee.id)
      handleClose(false)
    } catch (err: unknown) {
      setServerError(
        getErrorMessage(
          err,
          t("employee.notifications.deleteFailed", { name: employee.name })
        )
      )
    }
  }

  if (!employee) return null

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
              <Modal.Title>{t("employee.delete.title")}</Modal.Title>
              {employee.name ? (
                <Typography variant="caption-12" color="text-muted">
                  {employee.name}
                </Typography>
              ) : null}
            </div>
          </div>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="space-y-4">
          {serverError && (
            <div
              data-testid="delete-employee-server-error"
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

          <Typography as="p" variant="body-14" color="text-muted">
            {t("employee.delete.description", {
              name: employee.name,
            })}
          </Typography>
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
            disabled={isDeleting}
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

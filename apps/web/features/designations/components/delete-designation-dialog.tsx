"use client"

import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { getErrorMessage } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Notice } from "@krew/ui/components/notice"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

export interface DeleteDesignationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation: DesignationSummaryResponse | null
  onConfirm: (id: string) => Promise<void> | void
  onTransferClick?: (designation: DesignationSummaryResponse) => void
  isDeleting?: boolean
}

export function DeleteDesignationDialog({
  open,
  onOpenChange,
  designation,
  onConfirm,
  onTransferClick,
  isDeleting = false,
}: DeleteDesignationDialogProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const hasEmployees = (designation?.headcount ?? 0) > 0

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleConfirm = async () => {
    if (!designation || hasEmployees || isDeleting) return
    setServerError(null)
    try {
      await onConfirm(designation.id)
      handleClose(false)
    } catch (err: unknown) {
      setServerError(getErrorMessage(err, t("designation.toast.deleteFailed")))
    }
  }

  if (!designation) return null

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
              <Modal.Title>{t("designation.delete.title")}</Modal.Title>
              {designation.name ? (
                <Typography variant="caption-12" color="text-muted">
                  {designation.name}
                </Typography>
              ) : null}
            </div>
          </div>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="space-y-4">
          {serverError && (
            <div
              data-testid="delete-designation-server-error"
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

          {hasEmployees ? (
            <div className="space-y-3">
              <Notice
                variant="warning"
                title={t("designation.delete.title")}
                description={t("designation.delete.hasMembersWarning", {
                  count: designation.headcount,
                })}
              />
              {onTransferClick && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    handleClose(false)
                    onTransferClick(designation)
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
              {t("designation.delete.description", {
                name: designation.name,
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
            disabled={hasEmployees || isDeleting}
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

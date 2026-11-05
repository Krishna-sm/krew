"use client"

import type { RoleSummaryResponse } from "@krew/contracts-access-control"
import { getErrorMessage } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Notice } from "@krew/ui/components/notice"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

export interface DeleteRoleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleSummaryResponse | undefined
  onConfirm: (id: string) => Promise<void> | void
  isDeleting?: boolean
}

export function DeleteRoleDialog({
  open,
  onOpenChange,
  role,
  onConfirm,
  isDeleting = false,
}: DeleteRoleDialogProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const hasMembers = (role?.memberCount ?? 0) > 0

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleConfirm = async () => {
    if (!role || hasMembers || isDeleting) return
    setServerError(null)
    try {
      await onConfirm(role.id)
      handleClose(false)
    } catch (err: unknown) {
      setServerError(getErrorMessage(err, t("role.notifications.error")))
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-lg sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("role.deleteModal.title")}</Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="space-y-4">
          {serverError && (
            <div className="flex items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5 text-caption-12 text-status-rejected">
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
            <Notice
              variant="warning"
              title={t("role.deleteModal.title")}
              description={t("role.deleteModal.hasMembersWarning", {
                count: role?.memberCount ?? 0,
              })}
            />
          ) : (
            <Typography as="p" variant="body-14" color="text-muted">
              {t("role.deleteModal.description", {
                name: role?.name.replace(/_/g, " ") ?? "",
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
              {t("role.deleteModal.cancel")}
            </Typography>
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={hasMembers || isDeleting}
          >
            <Typography variant="body-14-medium">
              {isDeleting
                ? t("role.deleteModal.deleting")
                : t("role.deleteModal.confirm")}
            </Typography>
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

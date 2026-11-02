"use client"

import {
  archiveDepartmentSchema,
  departmentFormMessages,
  type DepartmentSummaryResponse,
} from "@krew/contracts-department"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { InputGroup } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { useForm } from "react-hook-form"

export interface ArchiveDepartmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department: DepartmentSummaryResponse | null
  onConfirm: (id: string, remark: string) => Promise<void> | void
  onTransferClick?: (department: DepartmentSummaryResponse) => void
  isArchiving?: boolean
}

interface ArchiveFormValues {
  remark: string
}

export function ArchiveDepartmentDialog({
  open,
  onOpenChange,
  department,
  onConfirm,
  onTransferClick,
  isArchiving = false,
}: ArchiveDepartmentDialogProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ArchiveFormValues>({
    resolver: createZodResolver(
      archiveDepartmentSchema,
      departmentFormMessages
    ),
    defaultValues: {
      remark: "",
    },
  })

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
      reset({ remark: "" })
    }
    onOpenChange(nextOpen)
  }

  if (!department) return null

  const hasMembers = department.memberCount > 0
  const departmentSubtitle = `${department.name} (${department.code})`

  const handleArchiveSubmit = async (data: ArchiveFormValues) => {
    setServerError(null)
    try {
      await onConfirm(department.id, data.remark)
      handleClose(false)
    } catch (err: unknown) {
      const apiErr = err as { code?: string; message?: string }
      if (apiErr?.code === "CANNOT_ARCHIVE_WITH_ACTIVE_MEMBERS") {
        setError("remark", {
          type: "server",
          message:
            apiErr.message || "Cannot archive department with active members",
        })
      } else if (apiErr?.message) {
        setServerError(apiErr.message)
      } else {
        setServerError("Failed to archive department")
      }
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-[32rem] sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-button bg-status-rejected-bg text-status-rejected">
              <Icon name="XCircle" size="md" color="status-rejected" />
            </div>
            <div>
              <Modal.Title>{t("department.archive.title")}</Modal.Title>
              <Modal.Description>{departmentSubtitle}</Modal.Description>
            </div>
          </div>
          <Modal.CloseButton />
        </Modal.Header>

        {hasMembers ? (
          <div>
            <Modal.Body className="space-y-3">
              <div className="rounded-card border border-status-pending-bg bg-status-pending-bg/30 p-3.5">
                <Typography
                  as="p"
                  variant="body-14"
                  color="text"
                  className="font-medium"
                >
                  {t("department.archive.warningTitle")}
                </Typography>
                <Typography
                  as="p"
                  variant="caption-12"
                  color="text-muted"
                  className="mt-1"
                >
                  {t("department.archive.warningMessage", {
                    count: department.memberCount,
                  })}
                </Typography>
              </div>
            </Modal.Body>

            <Modal.Footer className="border-t-0 pt-2 sm:pt-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => onOpenChange(false)}
              >
                {t("department.archive.cancel")}
              </Button>
              {onTransferClick && (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => {
                    onOpenChange(false)
                    onTransferClick(department)
                  }}
                >
                  {t("department.archive.transferMembers")}
                </Button>
              )}
            </Modal.Footer>
          </div>
        ) : (
          <form onSubmit={handleSubmit(handleArchiveSubmit)}>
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

              <Typography as="p" variant="body-14" color="text">
                {t("department.archive.explanation")}
              </Typography>

              <Field invalid={Boolean(errors.remark)}>
                <Field.Label htmlFor="archive-remark">
                  {t("department.archive.remarkLabel")}
                </Field.Label>
                <InputGroup className="h-20 items-start py-2">
                  <textarea
                    id="archive-remark"
                    placeholder={t("department.archive.remarkPlaceholder")}
                    className="w-full h-full bg-transparent border-0 outline-none resize-none text-body-14 text-text placeholder:text-text-muted"
                    {...register("remark", {
                      onChange: () => {
                        clearErrors("remark")
                        setServerError(null)
                      },
                    })}
                  />
                </InputGroup>
                {errors.remark ? (
                  <Field.Error>{errors.remark.message}</Field.Error>
                ) : (
                  <Field.Description>
                    {t("department.archive.remarkDescription")}
                  </Field.Description>
                )}
              </Field>
            </Modal.Body>

            <Modal.Footer className="border-t-0 pt-2 sm:pt-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => onOpenChange(false)}
                disabled={isArchiving}
              >
                {t("department.archive.cancel")}
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isArchiving}
              >
                {isArchiving
                  ? t("department.archive.submitting")
                  : t("department.archive.submit")}
              </Button>
            </Modal.Footer>
          </form>
        )}
      </Modal.Content>
    </Modal>
  )
}

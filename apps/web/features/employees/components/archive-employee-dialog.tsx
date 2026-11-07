"use client"

import {
  archiveEmployeeSchema,
  employeeFormMessages,
  type EmployeeSummaryResponse,
} from "@krew/contracts-employee"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Textarea } from "@krew/ui/components/textarea"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { useForm } from "react-hook-form"

export interface ArchiveEmployeeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: EmployeeSummaryResponse | null
  onConfirm: (id: string, remark?: string) => Promise<void> | void
  isArchiving?: boolean
}

interface ArchiveFormValues {
  remark?: string
}

export function ArchiveEmployeeDialog({
  open,
  onOpenChange,
  employee,
  onConfirm,
  isArchiving = false,
}: ArchiveEmployeeDialogProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm<ArchiveFormValues>({
    resolver: createZodResolver(archiveEmployeeSchema, employeeFormMessages),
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

  if (!employee) return null

  const handleArchiveSubmit = async (data: ArchiveFormValues) => {
    setServerError(null)
    try {
      await onConfirm(employee.id, data.remark)
      handleClose(false)
    } catch (err: unknown) {
      const apiErr = err as { code?: string; message?: string }
      if (apiErr?.code === "CANNOT_ARCHIVE_SELF") {
        setServerError(t("employee.errors.cannotArchiveSelf"))
      } else if (apiErr?.code === "CANNOT_ARCHIVE_SUPER_ADMIN") {
        setServerError(t("employee.errors.cannotArchiveSuperAdmin"))
      } else if (apiErr?.code === "EMPLOYEE_ALREADY_ARCHIVED") {
        setServerError(t("employee.errors.alreadyArchived"))
      } else if (apiErr?.message) {
        setServerError(apiErr.message)
      } else {
        setServerError(t("employee.notifications.archiveFailed"))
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
              <Modal.Title>{t("employee.archive.title")}</Modal.Title>
              <Modal.Description>{employee.name}</Modal.Description>
            </div>
          </div>
          <Modal.CloseButton />
        </Modal.Header>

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
              {t("employee.archive.description", { name: employee.name })}
            </Typography>

            <Field invalid={Boolean(errors.remark)}>
              <Field.Label htmlFor="employee-archive-remark">
                {t("employee.archive.remarkLabel")}
              </Field.Label>
              <Textarea
                id="employee-archive-remark"
                placeholder={t("employee.archive.remarkPlaceholder")}
                maxLength={500}
                showCount
                {...register("remark", {
                  onChange: () => {
                    clearErrors("remark")
                    setServerError(null)
                  },
                })}
              />
              {errors.remark ? (
                <Field.Error>{errors.remark.message}</Field.Error>
              ) : (
                <Field.Description>
                  {t("employee.archive.remarkDescription")}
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
              {t("common.actions.cancel")}
            </Button>
            <Button type="submit" variant="destructive" disabled={isArchiving}>
              {t("common.actions.archive")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

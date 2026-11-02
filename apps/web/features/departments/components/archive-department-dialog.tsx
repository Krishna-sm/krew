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

  const {
    register,
    handleSubmit,
    reset,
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

  React.useEffect(() => {
    if (!open) {
      reset({ remark: "" })
    }
  }, [open, reset])

  if (!department) return null

  const hasMembers = department.memberCount > 0
  const departmentSubtitle = `${department.name} (${department.code})`

  const handleArchive = async (data: ArchiveFormValues) => {
    await onConfirm(department.id, data.remark)
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Backdrop />
      <Modal.Content className="sm:max-w-md">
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

            <Modal.Footer>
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
          <form onSubmit={handleSubmit(handleArchive)}>
            <Modal.Body className="space-y-4">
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
                    {...register("remark")}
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

            <Modal.Footer>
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

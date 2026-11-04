"use client"

import {
  archiveDesignationSchema,
  designationFormMessages,
  type ArchiveDesignationInput,
  type DesignationSummaryResponse,
} from "@krew/contracts-designation"
import { applyApiFormError } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Textarea } from "@krew/ui/components/textarea"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

export interface ArchiveDesignationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation: DesignationSummaryResponse | null
  availableDesignations?: DesignationSummaryResponse[]
  onConfirm: (
    id: string,
    input: ArchiveDesignationInput
  ) => Promise<void> | void
  isArchiving?: boolean
}

interface ArchiveFormValues {
  reassignTo?: string | null
  remark?: string
}

export function ArchiveDesignationDialog({
  open,
  onOpenChange,
  designation,
  availableDesignations = [],
  onConfirm,
  isArchiving = false,
}: ArchiveDesignationDialogProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    setValue,
    control,
    formState: { errors },
  } = useForm<ArchiveFormValues>({
    resolver: createZodResolver(
      archiveDesignationSchema,
      designationFormMessages
    ),
    defaultValues: {
      reassignTo: null,
      remark: "",
    },
  })

  const reassignTo = useWatch({ control, name: "reassignTo" })

  if (!designation) return null

  const hasActiveMembers = designation.headcount > 0
  const eligibleTargets = availableDesignations.filter(
    (d) => d.id !== designation.id && !d.archivedAt
  )

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
      reset({ reassignTo: null, remark: "" })
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const handleArchiveSubmit = async (data: ArchiveFormValues) => {
    setServerError(null)
    clearErrors()

    if (hasActiveMembers && !data.reassignTo) {
      setError("reassignTo", {
        type: "manual",
        message: t("designation.archive.warningMessage", {
          count: designation.headcount,
        }),
      })
      return
    }

    try {
      await onConfirm(designation.id, {
        reassignTo: data.reassignTo || null,
        remark: data.remark || undefined,
      })
      handleClose(false)
    } catch (err: unknown) {
      applyApiFormError(err, {
        setError,
        setServerError,
        fieldMap: {
          CANNOT_ARCHIVE_WITH_ACTIVE_MEMBERS: "reassignTo",
          CANNOT_REASSIGN_TO_SELF: "reassignTo",
          CANNOT_REASSIGN_TO_ARCHIVED: "reassignTo",
        },
        messageMap: {
          CANNOT_ARCHIVE_WITH_ACTIVE_MEMBERS: t(
            "designation.errors.cannotArchiveWithActiveMembers"
          ),
          CANNOT_REASSIGN_TO_SELF: t("designation.errors.cannotReassignToSelf"),
          CANNOT_REASSIGN_TO_ARCHIVED: t(
            "designation.errors.cannotReassignToArchived"
          ),
        },
        fallbackMessage: t("designation.toast.archiveFailed"),
        action: "archive designation",
      })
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
              <Modal.Title>{t("designation.archive.title")}</Modal.Title>
              <Modal.Description>{designation.name}</Modal.Description>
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

            {hasActiveMembers ? (
              <div className="space-y-3">
                <div className="rounded-card border border-status-pending-bg bg-status-pending-bg/30 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Typography
                        as="p"
                        variant="body-14"
                        color="text"
                        className="font-medium"
                      >
                        {t("designation.archive.warningTitle")}
                      </Typography>
                      <Typography
                        as="p"
                        variant="caption-12"
                        color="text-muted"
                        className="mt-1"
                      >
                        {t("designation.archive.warningMessage", {
                          count: designation.headcount,
                        })}
                      </Typography>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="shrink-0 whitespace-nowrap self-start"
                      onClick={() => {
                        const el = document.getElementById("reassign-to")
                        el?.focus()
                        el?.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        })
                      }}
                    >
                      {t("designation.actions.transfer")}
                    </Button>
                  </div>
                </div>

                <Field invalid={Boolean(errors.reassignTo)}>
                  <Field.Label htmlFor="reassign-to" required>
                    {t("designation.archive.reassignLabel")}
                  </Field.Label>
                  <Select
                    id="reassign-to"
                    aria-label={t("designation.archive.reassignLabel")}
                    value={reassignTo ?? ""}
                    onValueChange={(val) => {
                      setValue("reassignTo", val, { shouldValidate: true })
                      clearErrors("reassignTo")
                      setServerError(null)
                    }}
                    placeholder={t("designation.archive.reassignPlaceholder")}
                    renderValue={(val) =>
                      eligibleTargets.find((target) => target.id === val)
                        ?.name ?? val
                    }
                  >
                    {eligibleTargets.map((target) => (
                      <SelectOption
                        key={target.id}
                        value={target.id}
                        label={target.name}
                      >
                        {target.name}
                      </SelectOption>
                    ))}
                  </Select>
                  {errors.reassignTo && (
                    <Field.Error>{errors.reassignTo.message}</Field.Error>
                  )}
                </Field>
              </div>
            ) : (
              <Typography as="p" variant="body-14" color="text">
                {t("designation.archive.explanation")}
              </Typography>
            )}

            <Field invalid={Boolean(errors.remark)} required={false}>
              <Field.Label htmlFor="archive-desig-remark" optional={false}>
                {t("designation.archive.remarkLabel")}
              </Field.Label>
              <Textarea
                id="archive-desig-remark"
                placeholder={t("designation.archive.remarkPlaceholder")}
                maxLength={500}
                showCount
                {...register("remark", {
                  onChange: () => {
                    clearErrors("remark")
                    setServerError(null)
                  },
                })}
              />
              {errors.remark && (
                <Field.Error>{errors.remark.message}</Field.Error>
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
              {t("designation.archive.cancel")}
            </Button>
            <Button type="submit" variant="destructive" disabled={isArchiving}>
              {isArchiving
                ? t("designation.archive.submitting")
                : t("designation.archive.submit")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

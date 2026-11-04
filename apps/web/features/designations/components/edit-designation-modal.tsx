"use client"

import {
  designationFormMessages,
  updateDesignationSchema,
  type DesignationSummaryResponse,
  type UpdateDesignationInput,
} from "@krew/contracts-designation"
import { applyApiFormError } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Textarea } from "@krew/ui/components/textarea"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { useForm } from "react-hook-form"

export interface EditDesignationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation: DesignationSummaryResponse | null
  onSubmit: (id: string, data: UpdateDesignationInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function EditDesignationModal({
  open,
  onOpenChange,
  designation,
  onSubmit,
  isSubmitting = false,
}: EditDesignationModalProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<UpdateDesignationInput>({
    mode: "all",
    resolver: createZodResolver(
      updateDesignationSchema,
      designationFormMessages
    ),
    values: designation
      ? {
          name: designation.name,
          description: designation.description ?? "",
        }
      : undefined,
  })

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        setFocus("name")
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [open, setFocus])

  if (!designation) return null

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const handleFormSubmit = async (data: UpdateDesignationInput) => {
    setServerError(null)
    clearErrors()
    try {
      await onSubmit(designation.id, data)
      handleClose(false)
    } catch (err: unknown) {
      applyApiFormError(err, {
        setError,
        setServerError,
        fieldMap: {
          DESIGNATION_NAME_EXISTS: "name",
        },
        messageMap: {
          DESIGNATION_NAME_EXISTS: t("designation.errors.nameExists"),
        },
        fallbackMessage: t("designation.toast.updateFailed"),
        action: "update designation",
      })
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-[32rem] sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("designation.edit.title")}</Modal.Title>
          <Modal.Description>
            {t("designation.edit.description", { name: designation.name })}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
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

            <Field invalid={Boolean(errors.name)}>
              <Field.Label htmlFor="edit-desig-name" required>
                {t("designation.edit.nameLabel")}
              </Field.Label>
              <Input
                id="edit-desig-name"
                autoFocus
                placeholder={t("designation.edit.namePlaceholder")}
                {...register("name", {
                  onChange: () => {
                    clearErrors("name")
                    setServerError(null)
                  },
                })}
              />
              {errors.name && <Field.Error>{errors.name.message}</Field.Error>}
            </Field>

            <Field invalid={Boolean(errors.description)} required={false}>
              <Field.Label htmlFor="edit-desig-description" optional={false}>
                {t("designation.edit.descriptionLabel")}
              </Field.Label>
              <Textarea
                id="edit-desig-description"
                placeholder={t("designation.edit.descriptionPlaceholder")}
                maxLength={500}
                showCount
                {...register("description")}
              />
              {errors.description && (
                <Field.Error>{errors.description.message}</Field.Error>
              )}
            </Field>
          </Modal.Body>

          <Modal.Footer className="border-t-0 pt-2 sm:pt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {t("designation.edit.cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting
                ? t("designation.edit.submitting")
                : t("designation.edit.submit")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

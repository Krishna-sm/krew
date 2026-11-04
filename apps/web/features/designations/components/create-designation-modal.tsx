"use client"

import {
  createDesignationSchema,
  designationFormMessages,
  type CreateDesignationInput,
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

export interface CreateDesignationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateDesignationInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateDesignationModal({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: CreateDesignationModalProps) {
  const { t } = useT()

  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<CreateDesignationInput>({
    mode: "all",
    resolver: createZodResolver(
      createDesignationSchema,
      designationFormMessages
    ),
    defaultValues: {
      name: "",
      description: "",
    },
  })

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        setFocus("name")
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [open, setFocus])

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
      reset({
        name: "",
        description: "",
      })
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const handleFormSubmit = async (data: CreateDesignationInput) => {
    setServerError(null)
    clearErrors()
    try {
      await onSubmit(data)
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
        fallbackMessage: t("designation.toast.createFailed"),
        action: "create designation",
      })
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-lg sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("designation.create.title")}</Modal.Title>
          <Modal.Description>
            {t("designation.create.description")}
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
              <Field.Label htmlFor="desig-name" required>
                {t("designation.create.nameLabel")}
              </Field.Label>
              <Input
                id="desig-name"
                autoFocus
                placeholder={t("designation.create.namePlaceholder")}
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
              <Field.Label htmlFor="desig-description" optional={false}>
                {t("designation.create.descriptionLabel")}
              </Field.Label>
              <Textarea
                id="desig-description"
                placeholder={t("designation.create.descriptionPlaceholder")}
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
              {t("designation.create.cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting
                ? t("designation.create.submitting")
                : t("designation.create.submit")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

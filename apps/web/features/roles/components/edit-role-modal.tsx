"use client"

import {
  updateRoleSchema,
  type RoleSummaryResponse,
  type UpdateRoleInput,
} from "@krew/contracts-access-control"
import { applyApiFormError } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { useForm } from "react-hook-form"

export interface EditRoleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleSummaryResponse | undefined
  onSubmit: (id: string, data: UpdateRoleInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function EditRoleModal({
  open,
  onOpenChange,
  role,
  onSubmit,
  isSubmitting = false,
}: EditRoleModalProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const messages = React.useMemo(
    () => ({
      name: {
        required: t("role.editModal.errors.nameRequired"),
        tooShort: t("role.editModal.errors.nameMin"),
        tooLong: t("role.editModal.errors.nameMax"),
        invalid: t("role.editModal.errors.nameMin"),
      },
    }),
    [t]
  )

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<UpdateRoleInput>({
    mode: "all",
    resolver: createZodResolver(updateRoleSchema, messages),
    values: role ? { name: role.name } : undefined,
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
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const handleFormSubmit = async (data: UpdateRoleInput) => {
    if (!role) return
    setServerError(null)
    clearErrors()
    try {
      await onSubmit(role.id, data)
      handleClose(false)
    } catch (err: unknown) {
      applyApiFormError(err, {
        setError,
        setServerError,
        fieldMap: {
          ROLE_NAME_EXISTS: "name",
        },
        messageMap: {
          ROLE_NAME_EXISTS: t("role.editModal.errors.nameExists"),
        },
        fallbackMessage: t("role.notifications.error"),
        action: "update role",
      })
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-lg sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("role.editModal.title")}</Modal.Title>
          <Modal.Description>
            {t("role.editModal.description")}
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
              <Field.Label htmlFor="role-edit-name" required>
                {t("role.editModal.nameLabel")}
              </Field.Label>
              <Input
                id="role-edit-name"
                autoFocus
                placeholder={t("role.editModal.namePlaceholder")}
                {...register("name", {
                  onChange: () => {
                    clearErrors("name")
                    setServerError(null)
                  },
                })}
              />
              {errors.name && <Field.Error>{errors.name.message}</Field.Error>}
            </Field>
          </Modal.Body>

          <Modal.Footer className="border-t-0 pt-2 sm:pt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleClose(false)}
              disabled={isSubmitting}
            >
              <Typography variant="body-14-medium">
                {t("role.editModal.cancel")}
              </Typography>
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              <Typography variant="body-14-medium">
                {isSubmitting
                  ? t("role.editModal.submitting")
                  : t("role.editModal.submit")}
              </Typography>
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

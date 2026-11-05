"use client"

import {
  createRoleSchema,
  type CreateRoleInput,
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

export interface CreateRoleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateRoleInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateRoleModal({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: CreateRoleModalProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const messages = React.useMemo(
    () => ({
      name: {
        required: t("role.createModal.errors.nameRequired"),
        tooShort: t("role.createModal.errors.nameMin"),
        tooLong: t("role.createModal.errors.nameMax"),
        invalid: t("role.createModal.errors.nameMin"),
      },
    }),
    [t]
  )

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<CreateRoleInput>({
    mode: "all",
    resolver: createZodResolver(createRoleSchema, messages),
    defaultValues: {
      name: "",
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
      reset({ name: "" })
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const handleFormSubmit = async (data: CreateRoleInput) => {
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
          ROLE_NAME_EXISTS: "name",
        },
        messageMap: {
          ROLE_NAME_EXISTS: t("role.createModal.errors.nameExists"),
        },
        fallbackMessage: t("role.notifications.error"),
        action: "create role",
      })
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-lg sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("role.createModal.title")}</Modal.Title>
          <Modal.Description>
            {t("role.createModal.description")}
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
              <Field.Label htmlFor="role-create-name" required>
                {t("role.createModal.nameLabel")}
              </Field.Label>
              <Input
                id="role-create-name"
                autoFocus
                placeholder={t("role.createModal.namePlaceholder")}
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
                {t("role.createModal.cancel")}
              </Typography>
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              <Typography variant="body-14-medium">
                {isSubmitting
                  ? t("role.createModal.submitting")
                  : t("role.createModal.submit")}
              </Typography>
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

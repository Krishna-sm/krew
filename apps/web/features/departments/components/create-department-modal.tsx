"use client"

import {
  createDepartmentSchema,
  departmentFormMessages,
  type CreateDepartmentInput,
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

export interface CreateDepartmentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateDepartmentInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateDepartmentModal({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: CreateDepartmentModalProps) {
  const { t } = useT()

  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreateDepartmentInput>({
    mode: "all",
    resolver: createZodResolver(createDepartmentSchema, departmentFormMessages),
    defaultValues: {
      name: "",
      code: "",
      description: "",
    },
  })

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
      reset({
        name: "",
        code: "",
        description: "",
      })
    }
    onOpenChange(nextOpen)
  }

  const handleFormSubmit = async (data: CreateDepartmentInput) => {
    setServerError(null)
    try {
      await onSubmit(data)
      handleClose(false)
    } catch (err: unknown) {
      const apiErr = err as { code?: string; message?: string }
      if (
        apiErr?.code === "DEPARTMENT_NAME_EXISTS" ||
        apiErr?.code === "DEPARTMENT_SLUG_EXISTS"
      ) {
        setError("name", {
          type: "server",
          message: apiErr.message || t("department.errors.nameExists"),
        })
      } else if (apiErr?.code === "DEPARTMENT_CODE_EXISTS") {
        setError("code", {
          type: "server",
          message: apiErr.message || t("department.errors.codeExists"),
        })
      } else if (apiErr?.message) {
        setServerError(apiErr.message)
      } else {
        setServerError(t("department.errors.resourceExists"))
      }
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-[32rem] sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("department.create.title")}</Modal.Title>
          <Modal.Description>
            {t("department.create.description")}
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
              <Field.Label htmlFor="dept-name" required>
                {t("department.create.nameLabel")}
              </Field.Label>
              <InputGroup>
                <InputGroup.Input
                  id="dept-name"
                  placeholder={t("department.create.namePlaceholder")}
                  {...register("name", {
                    onChange: () => {
                      clearErrors("name")
                      setServerError(null)
                    },
                  })}
                />
              </InputGroup>
              {errors.name && <Field.Error>{errors.name.message}</Field.Error>}
            </Field>

            <Field invalid={Boolean(errors.code)}>
              <Field.Label htmlFor="dept-code" required>
                {t("department.create.codeLabel")}
              </Field.Label>
              <InputGroup>
                <InputGroup.Input
                  id="dept-code"
                  placeholder={t("department.create.codePlaceholder")}
                  maxLength={10}
                  className="uppercase font-mono"
                  {...register("code", {
                    onChange: (e) => {
                      clearErrors("code")
                      setServerError(null)
                      e.target.value = e.target.value.toUpperCase()
                    },
                  })}
                />
              </InputGroup>
              <Field.Description>
                {t("department.create.codeDescription")}
              </Field.Description>
              {errors.code && <Field.Error>{errors.code.message}</Field.Error>}
            </Field>

            <Field invalid={Boolean(errors.description)} required={false}>
              <Field.Label htmlFor="dept-description" optional={false}>
                {t("department.create.descriptionLabel")}
              </Field.Label>
              <InputGroup className="h-20 items-start py-2">
                <textarea
                  id="dept-description"
                  placeholder={t("department.create.descriptionPlaceholder")}
                  className="w-full h-full bg-transparent border-0 outline-none resize-none text-body-14 text-text placeholder:text-text-muted"
                  {...register("description")}
                />
              </InputGroup>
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
              {t("department.create.cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting
                ? t("department.create.submitting")
                : t("department.create.submit")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

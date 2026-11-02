"use client"

import {
  departmentFormMessages,
  updateDepartmentSchema,
  type DepartmentSummaryResponse,
  type UpdateDepartmentInput,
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

export interface EditDepartmentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department: DepartmentSummaryResponse | null
  onSubmit: (id: string, data: UpdateDepartmentInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function EditDepartmentModal({
  open,
  onOpenChange,
  department,
  onSubmit,
  isSubmitting = false,
}: EditDepartmentModalProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<UpdateDepartmentInput>({
    mode: "all",
    resolver: createZodResolver(updateDepartmentSchema, departmentFormMessages),
    values: department
      ? {
          name: department.name,
          code: department.code,
          description: department.description ?? "",
        }
      : undefined,
  })

  if (!department) return null

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleFormSubmit = async (data: UpdateDepartmentInput) => {
    setServerError(null)
    try {
      await onSubmit(department.id, data)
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
          <Modal.Title>{t("department.edit.title")}</Modal.Title>
          <Modal.Description>
            {t("department.edit.description", { name: department.name })}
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
              <Field.Label htmlFor="edit-dept-name" required>
                {t("department.edit.nameLabel")}
              </Field.Label>
              <InputGroup>
                <InputGroup.Input
                  id="edit-dept-name"
                  placeholder={t("department.edit.namePlaceholder")}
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
              <Field.Label htmlFor="edit-dept-code" required>
                {t("department.edit.codeLabel")}
              </Field.Label>
              <InputGroup>
                <InputGroup.Input
                  id="edit-dept-code"
                  placeholder={t("department.edit.codePlaceholder")}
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
              {errors.code && <Field.Error>{errors.code.message}</Field.Error>}
            </Field>

            <Field invalid={Boolean(errors.description)} required={false}>
              <Field.Label htmlFor="edit-dept-description" optional={false}>
                {t("department.edit.descriptionLabel")}
              </Field.Label>
              <InputGroup className="h-20 items-start py-2">
                <textarea
                  id="edit-dept-description"
                  placeholder={t("department.edit.descriptionPlaceholder")}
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
              {t("department.edit.cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting
                ? t("department.edit.submitting")
                : t("department.edit.submit")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

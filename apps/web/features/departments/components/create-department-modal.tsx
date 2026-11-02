import {
  createDepartmentSchema,
  departmentFormMessages,
  toSlug,
  type CreateDepartmentInput,
} from "@krew/contracts-department"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { InputGroup } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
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

  const [nameValue, setNameValue] = React.useState("")

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateDepartmentInput>({
    resolver: createZodResolver(createDepartmentSchema, departmentFormMessages),
    defaultValues: {
      name: "",
      code: "",
      description: "",
    },
  })

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setNameValue("")
      reset({
        name: "",
        code: "",
        description: "",
      })
    }
    onOpenChange(nextOpen)
  }

  const computedSlug = React.useMemo(() => toSlug(nameValue), [nameValue])
  const slugPreview = `/${computedSlug}`

  const handleFormSubmit = async (data: CreateDepartmentInput) => {
    await onSubmit(data)
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:max-w-md">
        <Modal.Header>
          <Modal.Title>{t("department.create.title")}</Modal.Title>
          <Modal.Description>
            {t("department.create.description")}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <Modal.Body className="space-y-4">
            <Field invalid={Boolean(errors.name)}>
              <Field.Label htmlFor="dept-name">
                {t("department.create.nameLabel")}
              </Field.Label>
              <InputGroup>
                <InputGroup.Input
                  id="dept-name"
                  placeholder={t("department.create.namePlaceholder")}
                  {...register("name", {
                    onChange: (e) => setNameValue(e.target.value),
                  })}
                />
              </InputGroup>
              {computedSlug ? (
                <Field.Description>
                  {t("department.create.slugPrefix")}
                  <span className="font-mono text-text">{slugPreview}</span>
                </Field.Description>
              ) : null}
              {errors.name && <Field.Error>{errors.name.message}</Field.Error>}
            </Field>

            <Field invalid={Boolean(errors.code)}>
              <Field.Label htmlFor="dept-code">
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
              <Field.Label htmlFor="dept-description" optional>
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

          <Modal.Footer>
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

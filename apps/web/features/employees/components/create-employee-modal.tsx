"use client"

import { useDepartmentsQuery } from "@/features/departments/api"
import { useDesignationsQuery } from "@/features/designations/api"
import { rolesQuery } from "@/features/roles/api"
import {
  createEmployeeSchema,
  DEFAULT_EMPLOYEE_ROLE_ID,
  employeeFormMessages,
  type CreateEmployeeInput,
} from "@krew/contracts-employee"
import { applyApiFormError } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Typography } from "@krew/ui/components/typography"
import { useQuery } from "@tanstack/react-query"
import * as React from "react"
import { Controller, useForm } from "react-hook-form"

export interface CreateEmployeeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateEmployeeInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateEmployeeModal({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: CreateEmployeeModalProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const departmentsQuery = useDepartmentsQuery({ status: "active" })
  const designationsQuery = useDesignationsQuery({ status: "active" })
  const rolesDataQuery = useQuery(rolesQuery())

  const activeDepartments = React.useMemo(() => {
    return (departmentsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [departmentsQuery.data])

  const activeDesignations = React.useMemo(() => {
    return (designationsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [designationsQuery.data])

  const assignableRoles = React.useMemo(() => {
    return (rolesDataQuery.data ?? []).filter((r) => !r.locked)
  }, [rolesDataQuery.data])

  const defaultRoleId = React.useMemo(() => {
    const empRole = assignableRoles.find(
      (r) => r.id === DEFAULT_EMPLOYEE_ROLE_ID
    )
    return empRole?.id ?? assignableRoles[0]?.id ?? ""
  }, [assignableRoles])

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreateEmployeeInput>({
    mode: "all",
    resolver: createZodResolver(createEmployeeSchema, employeeFormMessages),
    defaultValues: {
      name: "",
      phoneNumber: "",
      email: "",
      departmentId: "",
      designationId: "",
      roleId: "",
      image: undefined,
    },
  })

  // When assignable roles load and roleId is not set, set default to employee role
  React.useEffect(() => {
    if (defaultRoleId) {
      setValue("roleId", defaultRoleId, { shouldValidate: false })
    }
  }, [defaultRoleId, setValue])

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
      reset({
        name: "",
        phoneNumber: "",
        email: "",
        departmentId: "",
        designationId: "",
        roleId: defaultRoleId,
        image: undefined,
      })
    }
    onOpenChange(nextOpen)
  }

  const handleFormSubmit = async (data: CreateEmployeeInput) => {
    setServerError(null)
    try {
      const sanitizedPayload: CreateEmployeeInput = {
        ...data,
        image:
          data.image && data.image.trim().length > 0
            ? data.image.trim()
            : undefined,
      }
      await onSubmit(sanitizedPayload)
      handleClose(false)
    } catch (err: unknown) {
      applyApiFormError(err, {
        setError,
        setServerError,
        fieldMap: {
          EMPLOYEE_PHONE_TAKEN: "phoneNumber",
          EMPLOYEE_EMAIL_TAKEN: "email",
        },
      })
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Content className="sm:w-lg sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("employee.create.title")}</Modal.Title>
          <Modal.Description>
            {t("employee.create.description")}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <Modal.Body className="space-y-4">
            {serverError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5 text-caption-12 text-status-rejected"
              >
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
              <Field.Label htmlFor="employee-name" required>
                {t("employee.create.nameLabel")}
              </Field.Label>
              <Input
                id="employee-name"
                placeholder={t("employee.create.namePlaceholder")}
                {...register("name", {
                  onChange: () => {
                    clearErrors("name")
                    setServerError(null)
                  },
                })}
              />
              {errors.name && <Field.Error>{errors.name.message}</Field.Error>}
            </Field>

            <Field invalid={Boolean(errors.phoneNumber)}>
              <Field.Label htmlFor="employee-phone" required>
                {t("employee.create.phoneLabel")}
              </Field.Label>
              <Input
                id="employee-phone"
                placeholder={t("employee.create.phonePlaceholder")}
                {...register("phoneNumber", {
                  onChange: () => {
                    clearErrors("phoneNumber")
                    setServerError(null)
                  },
                })}
              />
              {errors.phoneNumber && (
                <Field.Error>{errors.phoneNumber.message}</Field.Error>
              )}
            </Field>

            <Field invalid={Boolean(errors.email)}>
              <Field.Label htmlFor="employee-email" required>
                {t("employee.create.emailLabel")}
              </Field.Label>
              <Input
                id="employee-email"
                type="email"
                placeholder={t("employee.create.emailPlaceholder")}
                {...register("email", {
                  onChange: () => {
                    clearErrors("email")
                    setServerError(null)
                  },
                })}
              />
              {errors.email && (
                <Field.Error>{errors.email.message}</Field.Error>
              )}
            </Field>

            <Controller
              control={control}
              name="departmentId"
              render={({ field }) => (
                <Field invalid={Boolean(errors.departmentId)}>
                  <Field.Label htmlFor="employee-department" required>
                    {t("employee.create.departmentLabel")}
                  </Field.Label>
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val)
                      clearErrors("departmentId")
                      setServerError(null)
                    }}
                    placeholder={t("employee.create.departmentPlaceholder")}
                  >
                    {activeDepartments.map((dept) => (
                      <SelectOption key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectOption>
                    ))}
                  </Select>
                  {errors.departmentId && (
                    <Field.Error>{errors.departmentId.message}</Field.Error>
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="designationId"
              render={({ field }) => (
                <Field invalid={Boolean(errors.designationId)}>
                  <Field.Label htmlFor="employee-designation" required>
                    {t("employee.create.designationLabel")}
                  </Field.Label>
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val)
                      clearErrors("designationId")
                      setServerError(null)
                    }}
                    placeholder={t("employee.create.designationPlaceholder")}
                  >
                    {activeDesignations.map((desig) => (
                      <SelectOption key={desig.id} value={desig.id}>
                        {desig.name}
                      </SelectOption>
                    ))}
                  </Select>
                  {errors.designationId && (
                    <Field.Error>{errors.designationId.message}</Field.Error>
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="roleId"
              render={({ field }) => (
                <Field invalid={Boolean(errors.roleId)}>
                  <Field.Label htmlFor="employee-role" required>
                    {t("employee.create.roleLabel")}
                  </Field.Label>
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val)
                      clearErrors("roleId")
                      setServerError(null)
                    }}
                    placeholder={t("employee.create.rolePlaceholder")}
                  >
                    {assignableRoles.map((r) => (
                      <SelectOption key={r.id} value={r.id}>
                        {r.name}
                      </SelectOption>
                    ))}
                  </Select>
                  {errors.roleId && (
                    <Field.Error>{errors.roleId.message}</Field.Error>
                  )}
                </Field>
              )}
            />

            <Field invalid={Boolean(errors.image)}>
              <Field.Label htmlFor="employee-image">
                {t("employee.create.imageLabel")}
              </Field.Label>
              <Input
                id="employee-image"
                placeholder={t("employee.create.imagePlaceholder")}
                {...register("image", {
                  onChange: () => {
                    clearErrors("image")
                    setServerError(null)
                  },
                })}
              />
              {errors.image && (
                <Field.Error>{errors.image.message}</Field.Error>
              )}
            </Field>
          </Modal.Body>

          <Modal.Footer className="flex items-center justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleClose(false)}
              disabled={isSubmitting}
            >
              {t("employee.create.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t("employee.create.submitting")
                : t("employee.create.submit")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

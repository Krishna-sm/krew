"use client"

import {
  createEmployeeSchema,
  DEFAULT_EMPLOYEE_ROLE_ID,
  employeeFormMessages,
  type CreateEmployeeInput,
} from "@krew/contracts-employee"
import { applyApiFormError } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import {
  COUNTRIES,
  COUNTRY_LIST,
  isValidE164,
  normalizeToE164,
  toNationalNumber,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { CountryPicker } from "@krew/ui/components/country-picker"
import { DocumentPicker } from "@krew/ui/components/document-picker"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Typography } from "@krew/ui/components/typography"
import { cn } from "@krew/ui/lib/utils"
import { useQuery } from "@tanstack/react-query"
import * as React from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import {
  useDepartmentDesignationsQuery,
  useDepartmentsQuery,
} from "@/features/departments/api"
import { rolesQuery } from "@/features/roles/api"

import { useEmployeeApi } from "../api/employee-api"
import {
  ManagerSelectField,
  useReportingManagerCandidates,
} from "./manager-select-field"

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
  const employeeApi = useEmployeeApi()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [country, setCountry] = React.useState<SupportedCountryCode>("IN")
  const [nationalNumber, setNationalNumber] = React.useState("")
  const [phoneAvailable, setPhoneAvailable] = React.useState<boolean | null>(
    null
  )
  const [emailAvailable, setEmailAvailable] = React.useState<boolean | null>(
    null
  )

  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const rolesDataQuery = useQuery(rolesQuery())

  const activeDepartments = React.useMemo(() => {
    return (departmentsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [departmentsQuery.data])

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
    getValues,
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
      managerId: undefined,
      image: null,
    },
  })

  const selectedDepartmentId = useWatch({ control, name: "departmentId" })
  const {
    candidates: managerCandidates,
    isLoading: isManagerCandidatesLoading,
  } = useReportingManagerCandidates({
    departmentId: selectedDepartmentId,
  })
  const designationsQuery = useDepartmentDesignationsQuery(
    selectedDepartmentId,
    Boolean(selectedDepartmentId)
  )

  const activeDesignations = React.useMemo(() => {
    if (!selectedDepartmentId) return []
    return (designationsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [designationsQuery.data, selectedDepartmentId])

  React.useEffect(() => {
    register("phoneNumber")
  }, [register])

  React.useEffect(() => {
    if (defaultRoleId) {
      setValue("roleId", defaultRoleId, { shouldValidate: false })
    }
  }, [defaultRoleId, setValue])

  React.useEffect(() => {
    if (!selectedDepartmentId || isManagerCandidatesLoading) return
    const currentManagerId = getValues("managerId")
    if (currentManagerId === undefined || currentManagerId === null) return
    const isCurrentManagerValid = managerCandidates.some(
      (opt) => opt.managerId === currentManagerId
    )
    if (!isCurrentManagerValid) {
      setValue(
        "managerId",
        undefined as unknown as CreateEmployeeInput["managerId"],
        { shouldValidate: true, shouldDirty: true }
      )
      clearErrors("managerId")
    }
  }, [
    clearErrors,
    getValues,
    isManagerCandidatesLoading,
    managerCandidates,
    selectedDepartmentId,
    setValue,
  ])

  const currentE164 = nationalNumber.trim()
    ? normalizeToE164(nationalNumber, country)
    : ""
  const isPhoneValid = Boolean(currentE164 && isValidE164(currentE164))

  React.useEffect(() => {
    if (!open || !isPhoneValid) return

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await employeeApi.checkAvailability(
          {
            phoneNumber: currentE164,
          },
          { signal: controller.signal }
        )
        if (controller.signal.aborted) return
        setPhoneAvailable(res.phoneAvailable)
        if (!res.phoneAvailable) {
          setError("phoneNumber", {
            message: t("employee.create.phoneTaken"),
          })
        } else {
          clearErrors("phoneNumber")
        }
      } catch {
        // network or abort error ignored
      }
    }, 350)

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [open, isPhoneValid, currentE164, employeeApi, setError, clearErrors, t])

  const watchedEmail = useWatch({ control, name: "email" })
  const trimmedEmail = (watchedEmail ?? "").trim()
  const isEmailValid = Boolean(
    trimmedEmail && z.string().email().safeParse(trimmedEmail).success
  )

  React.useEffect(() => {
    if (!open || !isEmailValid) return

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await employeeApi.checkAvailability(
          {
            email: trimmedEmail.toLowerCase(),
          },
          { signal: controller.signal }
        )
        if (controller.signal.aborted) return
        setEmailAvailable(res.emailAvailable)
        if (!res.emailAvailable) {
          setError("email", {
            message: t("employee.create.emailTaken"),
          })
        } else {
          clearErrors("email")
        }
      } catch {
        // network or abort error ignored
      }
    }, 350)

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [open, isEmailValid, trimmedEmail, employeeApi, setError, clearErrors, t])

  const phoneAvailableComputed = isPhoneValid ? phoneAvailable : null
  const emailAvailableComputed = isEmailValid ? emailAvailable : null

  const handlePhoneInputChange = (raw: string) => {
    let targetCountry = country
    if (raw.trim().startsWith("+")) {
      for (const c of COUNTRY_LIST) {
        if (raw.trim().startsWith(c.dial)) {
          targetCountry = c.code
          setCountry(c.code)
          break
        }
      }
    }
    const national = toNationalNumber(raw, targetCountry)
    setNationalNumber(national)
    const e164 = national ? normalizeToE164(national, targetCountry) : ""
    setValue("phoneNumber", e164, { shouldValidate: true, shouldDirty: true })
    setPhoneAvailable(null)
    clearErrors("phoneNumber")
    setServerError(null)
  }

  const handleCountryChange = (nextCountry: SupportedCountryCode) => {
    setCountry(nextCountry)
    if (nationalNumber.trim()) {
      const e164 = normalizeToE164(nationalNumber, nextCountry)
      setValue("phoneNumber", e164, { shouldValidate: true, shouldDirty: true })
    }
    setPhoneAvailable(null)
    clearErrors("phoneNumber")
    setServerError(null)
  }

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null)
      setCountry("IN")
      setNationalNumber("")
      setPhoneAvailable(null)
      setEmailAvailable(null)
      reset({
        name: "",
        phoneNumber: "",
        email: "",
        departmentId: "",
        designationId: "",
        roleId: defaultRoleId,
        managerId: undefined,
        image: null,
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
          data.image &&
          typeof data.image === "string" &&
          data.image.trim().length > 0
            ? data.image.trim()
            : null,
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
          DEPARTMENT_NOT_FOUND: "departmentId",
          DESIGNATION_NOT_FOUND: "designationId",
          DESIGNATION_NOT_IN_DEPARTMENT: "designationId",
          ROLE_NOT_FOUND: "roleId",
          ROLE_NOT_ASSIGNABLE: "roleId",
          MANAGER_NOT_FOUND: "managerId",
          ARCHIVED_MANAGER_NOT_ALLOWED: "managerId",
          INVALID_MANAGER_REFERENCE: "managerId",
          MANAGER_NOT_IN_DEPARTMENT: "managerId",
          SELF_MANAGER_NOT_ALLOWED: "managerId",
          CYCLIC_REPORTING_HIERARCHY: "managerId",
        },
      })
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Content className="sm:w-lg sm:max-w-xl sm:min-w-lg">
        <Modal.Header>
          <Modal.Title>{t("employee.create.title")}</Modal.Title>
          <Modal.Description>
            {t("employee.create.description")}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <form noValidate onSubmit={handleSubmit(handleFormSubmit)}>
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
              <div className="flex gap-2">
                <CountryPicker
                  id="employee-country"
                  value={country}
                  onValueChange={handleCountryChange}
                  formatTrigger="dial"
                  aria-label="Country code"
                  className="w-28 shrink-0"
                />
                <Input
                  id="employee-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder={COUNTRIES[country]?.placeholder ?? "98765 43210"}
                  wrapperClassName={cn(
                    "flex-1",
                    !errors.phoneNumber &&
                      phoneAvailableComputed === true &&
                      "border-status-approved focus-within:border-status-approved focus-within:ring-status-approved"
                  )}
                  value={nationalNumber}
                  onChange={(e) => handlePhoneInputChange(e.target.value)}
                />
              </div>
              <input
                type="hidden"
                value={
                  nationalNumber.trim()
                    ? normalizeToE164(nationalNumber, country)
                    : ""
                }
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
                wrapperClassName={cn(
                  !errors.email &&
                    emailAvailableComputed === true &&
                    "border-status-approved focus-within:border-status-approved focus-within:ring-status-approved"
                )}
                {...register("email", {
                  onChange: () => {
                    setEmailAvailable(null)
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
                    renderValue={(val) => {
                      const match = departmentsQuery.data?.find(
                        (d) => d.id === val
                      )
                      return match?.name ?? ""
                    }}
                    onValueChange={(val) => {
                      const prevDeptId = field.value
                      field.onChange(val)
                      clearErrors("departmentId")
                      setServerError(null)
                      if (val !== prevDeptId) {
                        const currentDesigId = getValues("designationId")
                        if (currentDesigId) {
                          setValue("designationId", "", { shouldDirty: true })
                          clearErrors("designationId")
                        }
                        const currentMgrId = getValues("managerId")
                        if (typeof currentMgrId === "string" && currentMgrId) {
                          setValue(
                            "managerId",
                            undefined as unknown as CreateEmployeeInput["managerId"],
                            { shouldDirty: true }
                          )
                          clearErrors("managerId")
                        }
                      }
                    }}
                    placeholder={t("employee.create.departmentPlaceholder")}
                  >
                    {activeDepartments.map((dept) => (
                      <SelectOption
                        key={dept.id}
                        value={dept.id}
                        label={dept.name}
                      >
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
                    disabled={!selectedDepartmentId}
                    value={field.value}
                    renderValue={(val) => {
                      const match = designationsQuery.data?.find(
                        (d) => d.id === val
                      )
                      return match?.name ?? ""
                    }}
                    onValueChange={(val) => {
                      field.onChange(val)
                      clearErrors("designationId")
                      setServerError(null)
                    }}
                    placeholder={
                      selectedDepartmentId
                        ? t("employee.create.designationPlaceholder")
                        : t("employee.create.designationSelectDepartmentFirst")
                    }
                  >
                    {activeDesignations.map((desig) => (
                      <SelectOption
                        key={desig.id}
                        value={desig.id}
                        label={desig.name}
                      >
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
                    renderValue={(val) => {
                      const match = assignableRoles.find((r) => r.id === val)
                      return match?.name ?? ""
                    }}
                    onValueChange={(val) => {
                      field.onChange(val)
                      clearErrors("roleId")
                      setServerError(null)
                    }}
                    placeholder={t("employee.create.rolePlaceholder")}
                  >
                    {assignableRoles.map((r) => (
                      <SelectOption key={r.id} value={r.id} label={r.name}>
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

            <Controller
              control={control}
              name="managerId"
              render={({ field }) => (
                <ManagerSelectField
                  id="employee-manager"
                  disabled={!selectedDepartmentId}
                  departmentSelected={Boolean(selectedDepartmentId)}
                  value={field.value}
                  candidates={managerCandidates}
                  errorMessage={errors.managerId?.message}
                  onValueChange={(val) => {
                    field.onChange(val)
                    clearErrors("managerId")
                    setServerError(null)
                  }}
                />
              )}
            />

            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <Field invalid={Boolean(errors.image)}>
                  <Field.Label htmlFor="employee-image" optional={false}>
                    {t("employee.create.imageLabel")}
                  </Field.Label>
                  <DocumentPicker
                    id="employee-image"
                    value={typeof field.value === "string" ? field.value : null}
                    onChange={(dataUrl) => {
                      field.onChange(dataUrl)
                      clearErrors("image")
                      setServerError(null)
                    }}
                    title={t("employee.create.imageDropTitle")}
                    subtitle={t("employee.create.imageDropSubtitle")}
                    invalid={Boolean(errors.image)}
                    aria-label={t("employee.create.imageLabel")}
                  />
                  {errors.image && (
                    <Field.Error>{errors.image.message}</Field.Error>
                  )}
                </Field>
              )}
            />
          </Modal.Body>

          <Modal.Footer className="flex items-center justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleClose(false)}
              disabled={isSubmitting}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {t("common.actions.create")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}

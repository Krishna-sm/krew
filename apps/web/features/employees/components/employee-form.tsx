"use client"

import {
  createEmployeeSchema,
  DEFAULT_EMPLOYEE_ROLE_ID,
  employeeFormMessages,
  type CreateEmployeeInput,
} from "@krew/contracts-employee"
import { ApiError, applyApiFormError } from "@krew/infra/api-error"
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

export interface EmployeeFormProps {
  title: string
  description?: string
  defaultValues?: Partial<CreateEmployeeInput> & { id?: string }
  onSubmit: (data: CreateEmployeeInput) => Promise<void> | void
  onBack?: () => void
  onCancel?: () => void
  isSubmitting?: boolean
  hideHeader?: boolean
  formId?: string
  onDirtyChange?: (isDirty: boolean) => void
}

function parsePhone(phone?: string): {
  country: SupportedCountryCode
  national: string
} {
  if (!phone) return { country: "IN", national: "" }
  const trimmed = phone.trim()
  if (trimmed.startsWith("+")) {
    for (const c of COUNTRY_LIST) {
      if (trimmed.startsWith(c.dial)) {
        return {
          country: c.code,
          national: toNationalNumber(trimmed.slice(c.dial.length), c.code),
        }
      }
    }
  }
  return { country: "IN", national: trimmed }
}

export function EmployeeForm({
  title,
  description,
  defaultValues,
  onSubmit,
  onBack,
  onCancel,
  isSubmitting = false,
  hideHeader = false,
  formId,
  onDirtyChange,
}: EmployeeFormProps) {
  const { t } = useT()
  const employeeApi = useEmployeeApi()
  const isEdit = Boolean(defaultValues?.id)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [phoneAvailable, setPhoneAvailable] = React.useState<boolean | null>(
    null
  )
  const [emailAvailable, setEmailAvailable] = React.useState<boolean | null>(
    null
  )

  const parsedInitialPhone = React.useMemo(
    () => parsePhone(defaultValues?.phoneNumber),
    [defaultValues?.phoneNumber]
  )
  const [country, setCountry] = React.useState<SupportedCountryCode>(
    parsedInitialPhone.country
  )
  const [nationalNumber, setNationalNumber] = React.useState(
    parsedInitialPhone.national
  )

  const [prevPhoneNumber, setPrevPhoneNumber] = React.useState(
    defaultValues?.phoneNumber
  )
  if (defaultValues?.phoneNumber !== prevPhoneNumber) {
    setPrevPhoneNumber(defaultValues?.phoneNumber)
    const parsed = parsePhone(defaultValues?.phoneNumber)
    setCountry(parsed.country)
    setNationalNumber(parsed.national)
  }

  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const rolesDataQuery = useQuery(rolesQuery())

  const assignableRoles = React.useMemo(() => {
    return (rolesDataQuery.data ?? []).filter((r) => !r.locked)
  }, [rolesDataQuery.data])

  const defaultRoleId = React.useMemo(() => {
    if (defaultValues?.roleId) return defaultValues.roleId
    const employeeRole = assignableRoles.find(
      (r) => r.id === DEFAULT_EMPLOYEE_ROLE_ID
    )
    return employeeRole?.id ?? assignableRoles[0]?.id ?? ""
  }, [assignableRoles, defaultValues])

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    setValue,
    reset,
    getValues,
    formState: { errors, isDirty },
  } = useForm<CreateEmployeeInput>({
    mode: "onTouched",
    resolver: createZodResolver(createEmployeeSchema, employeeFormMessages),
    values: defaultValues
      ? {
          name: defaultValues.name ?? "",
          phoneNumber: defaultValues.phoneNumber ?? "",
          email: defaultValues.email ?? "",
          departmentId: defaultValues.departmentId ?? "",
          designationId: defaultValues.designationId ?? "",
          roleId: defaultValues.roleId ?? defaultRoleId,
          managerId:
            defaultValues.managerId as CreateEmployeeInput["managerId"],
          image: defaultValues.image ?? null,
        }
      : undefined,
    defaultValues: {
      name: defaultValues?.name ?? "",
      phoneNumber: defaultValues?.phoneNumber ?? "",
      email: defaultValues?.email ?? "",
      departmentId: defaultValues?.departmentId ?? "",
      designationId: defaultValues?.designationId ?? "",
      roleId: defaultRoleId,
      managerId: defaultValues?.managerId,
      image: defaultValues?.image ?? null,
    },
  })

  const selectedDepartmentId = useWatch({ control, name: "departmentId" })
  const {
    candidates: managerCandidates,
    isLoading: isManagerCandidatesLoading,
  } = useReportingManagerCandidates({
    departmentId: selectedDepartmentId,
    excludeEmployeeId: defaultValues?.id,
  })
  const designationsQuery = useDepartmentDesignationsQuery(
    selectedDepartmentId,
    Boolean(selectedDepartmentId)
  )

  const activeDepartments = React.useMemo(() => {
    return (departmentsQuery.data ?? []).filter(
      (d) => !d.archivedAt || d.id === defaultValues?.departmentId
    )
  }, [departmentsQuery.data, defaultValues?.departmentId])

  const activeDesignations = React.useMemo(() => {
    if (!selectedDepartmentId) return []
    return (designationsQuery.data ?? []).filter(
      (d) => !d.archivedAt || d.id === defaultValues?.designationId
    )
  }, [
    designationsQuery.data,
    selectedDepartmentId,
    defaultValues?.designationId,
  ])

  React.useEffect(() => {
    register("phoneNumber")
  }, [register])

  React.useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  React.useEffect(() => {
    if (!defaultValues?.roleId && defaultRoleId) {
      reset((prev) => ({
        ...prev,
        roleId: prev.roleId || defaultRoleId,
      }))
    }
  }, [defaultRoleId, defaultValues?.roleId, reset])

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
    if (!isPhoneValid) return

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await employeeApi.checkAvailability(
          {
            phoneNumber: currentE164,
            excludeUserId: defaultValues?.id,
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
  }, [
    isPhoneValid,
    currentE164,
    defaultValues?.id,
    employeeApi,
    setError,
    clearErrors,
    t,
  ])

  const watchedEmail = useWatch({ control, name: "email" })
  const trimmedEmail = (watchedEmail ?? "").trim()
  const isEmailValid = Boolean(
    trimmedEmail && z.string().email().safeParse(trimmedEmail).success
  )

  React.useEffect(() => {
    if (!isEmailValid) return

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await employeeApi.checkAvailability(
          {
            email: trimmedEmail.toLowerCase(),
            excludeUserId: defaultValues?.id,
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
  }, [
    isEmailValid,
    trimmedEmail,
    defaultValues?.id,
    employeeApi,
    setError,
    clearErrors,
    t,
  ])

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

  const handleReset = () => {
    setServerError(null)
    clearErrors()
    setPhoneAvailable(null)
    setEmailAvailable(null)
    const parsed = parsePhone(defaultValues?.phoneNumber)
    setCountry(parsed.country)
    setNationalNumber(parsed.national)
    reset({
      name: defaultValues?.name ?? "",
      phoneNumber: defaultValues?.phoneNumber ?? "",
      email: defaultValues?.email ?? "",
      departmentId: defaultValues?.departmentId ?? "",
      designationId: defaultValues?.designationId ?? "",
      roleId: defaultValues?.roleId ?? defaultRoleId,
      managerId: defaultValues?.managerId,
      image: defaultValues?.image ?? null,
    })
    onCancel?.()
  }

  const onFormSubmit = async (data: CreateEmployeeInput) => {
    setServerError(null)
    try {
      const payload: CreateEmployeeInput = {
        name: data.name,
        phoneNumber: data.phoneNumber,
        email: data.email,
        departmentId: data.departmentId,
        designationId: data.designationId,
        roleId: data.roleId,
        managerId: data.managerId,
        image:
          data.image &&
          typeof data.image === "string" &&
          data.image.trim().length > 0
            ? data.image.trim()
            : null,
      }
      await onSubmit(payload)
    } catch (err) {
      if (err instanceof ApiError) {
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
      } else {
        setServerError(
          err instanceof Error ? err.message : "An unexpected error occurred"
        )
      }
    }
  }

  return (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit(onFormSubmit)}
      className="flex min-h-0 flex-1 flex-col gap-6"
    >
      {!hideHeader && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="h-9 w-9 shrink-0 p-0 text-text-muted hover:text-text"
                aria-label={t("employee.title")}
                data-testid="employee-form-back"
              >
                <Icon name="CaretLeft" size="md" color="text-muted" />
              </Button>
              <Typography as="h1" variant="heading-20" color="text">
                {title}
              </Typography>
            </div>
            {description && (
              <Typography
                as="p"
                variant="body-14"
                color="text-muted"
                className="pl-12"
              >
                {description}
              </Typography>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={isSubmitting}
              data-testid="employee-form-cancel"
            >
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={isSubmitting}
              data-testid="employee-form-submit"
            >
              {isEdit ? t("common.actions.save") : t("common.actions.create")}
            </Button>
          </div>
        </div>
      )}

      <div className="w-full space-y-6 rounded-card bg-surface p-6">
        {serverError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-card border border-status-rejected/20 bg-status-rejected/10 p-3 text-body-14 text-status-rejected"
          >
            <Icon name="WarningCircle" size="sm" color="status-rejected" />
            <Typography
              as="span"
              variant="body-14"
              color="text"
              className="text-status-rejected"
            >
              {serverError}
            </Typography>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field invalid={Boolean(errors.name)}>
              <Field.Label htmlFor="form-employee-name" required>
                {t("employee.create.nameLabel")}
              </Field.Label>
              <Input
                id="form-employee-name"
                defaultValue={defaultValues?.name}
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
          </div>

          <div>
            <Field invalid={Boolean(errors.phoneNumber)}>
              <Field.Label htmlFor="form-employee-phone" required>
                {t("employee.create.phoneLabel")}
              </Field.Label>
              <div className="flex gap-2">
                <CountryPicker
                  id="form-employee-country"
                  value={country}
                  onValueChange={handleCountryChange}
                  formatTrigger="dial"
                  aria-label="Country code"
                  className="w-28 shrink-0"
                />
                <Input
                  id="form-employee-phone"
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
                value={currentE164}
                data-testid="form-employee-phone-hidden"
              />
              {errors.phoneNumber && (
                <Field.Error>{errors.phoneNumber.message}</Field.Error>
              )}
            </Field>
          </div>

          <div>
            <Field invalid={Boolean(errors.email)}>
              <Field.Label htmlFor="form-employee-email" required>
                {t("employee.create.emailLabel")}
              </Field.Label>
              <Input
                id="form-employee-email"
                defaultValue={defaultValues?.email}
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
          </div>

          <div>
            <Controller
              control={control}
              name="departmentId"
              render={({ field }) => (
                <Field invalid={Boolean(errors.departmentId)}>
                  <Field.Label htmlFor="form-employee-department" required>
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
          </div>

          <div>
            <Controller
              control={control}
              name="designationId"
              render={({ field }) => (
                <Field invalid={Boolean(errors.designationId)}>
                  <Field.Label htmlFor="form-employee-designation" required>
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
          </div>

          <div className="sm:col-span-2">
            <Controller
              control={control}
              name="roleId"
              render={({ field }) => (
                <Field invalid={Boolean(errors.roleId)}>
                  <Field.Label htmlFor="form-employee-role" required>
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
          </div>

          <div className="sm:col-span-2">
            <Controller
              control={control}
              name="managerId"
              render={({ field }) => (
                <ManagerSelectField
                  id="form-employee-manager"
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
          </div>

          <div className="sm:col-span-2">
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <Field invalid={Boolean(errors.image)}>
                  <Field.Label htmlFor="form-employee-image" optional={false}>
                    {t("employee.create.imageLabel")}
                  </Field.Label>
                  <DocumentPicker
                    id="form-employee-image"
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
          </div>
        </div>
      </div>
    </form>
  )
}

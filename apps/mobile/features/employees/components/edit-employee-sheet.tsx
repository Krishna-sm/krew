import {
  employeeFormMessages,
  updateEmployeeSchema,
  type UpdateEmployeeInput,
} from "@krew/contracts-employee"
import { applyApiFormError, getErrorMessage } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import {
  COUNTRIES,
  getCountryByPhone,
  isValidE164,
  normalizeToE164,
  parsePhone,
  toNationalNumber,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { CountryPicker } from "@krew/ui-native/components/country-picker"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Keyboard, View } from "react-native"
import { z } from "zod"

import {
  useDepartmentDesignationsQuery,
  useDepartmentsQuery,
} from "@/features/departments"
import { useRolesQuery } from "@/features/roles"

import { employeeApi } from "../api/employee-api"
import {
  useEmployeeQuery,
  useUpdateEmployeeMutation,
} from "../api/employee-queries"
import type { EmployeeIdentity } from "../types"
import {
  ManagerPickerField,
  ManagerPickerSheet,
  useReportingManagerCandidates,
} from "./manager-picker-sheet"

export interface EditEmployeeSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee:
    | (EmployeeIdentity & {
        phoneNumber?: string
        email?: string
        departmentId?: string | null
        designationId?: string | null
        roleId?: string
        managerId?: string | null
        department?: string | null
        designation?: string | null
        role?: string
      })
    | null
  onSuccess?: () => void
  onSubmit?: (id: string, input: UpdateEmployeeInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function EditEmployeeSheet({
  open,
  onOpenChange,
  employee,
  onSuccess,
  onSubmit,
  isSubmitting = false,
}: EditEmployeeSheetProps) {
  const { t } = useT()
  const updateMutation = useUpdateEmployeeMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [internalSubmitting, setInternalSubmitting] = React.useState(false)

  const [departmentPickerOpen, setDepartmentPickerOpen] = React.useState(false)
  const [designationPickerOpen, setDesignationPickerOpen] =
    React.useState(false)
  const [rolePickerOpen, setRolePickerOpen] = React.useState(false)
  const [managerPickerOpen, setManagerPickerOpen] = React.useState(false)

  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const rolesQuery = useRolesQuery()

  const employeeDetailQuery = useEmployeeQuery(
    employee?.id ?? "",
    Boolean(open && employee?.id && !employee?.departmentId)
  )

  const activeDepartments = React.useMemo(() => {
    return (departmentsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [departmentsQuery.data])

  const assignableRoles = React.useMemo(() => {
    return (rolesQuery.data ?? []).filter((r) => !r.locked)
  }, [rolesQuery.data])

  const effectiveDepartmentId =
    employee?.departmentId ??
    employeeDetailQuery.data?.departmentId ??
    activeDepartments.find((d) => d.name === employee?.department)?.id ??
    ""
  const effectiveDesignationId =
    employee?.designationId ?? employeeDetailQuery.data?.designationId ?? ""
  const effectiveRoleId =
    employee?.roleId ??
    employeeDetailQuery.data?.roleId ??
    assignableRoles.find((r) => r.name === employee?.role)?.id ??
    ""
  const effectiveManagerId =
    employee?.managerId !== undefined
      ? employee.managerId
      : (employeeDetailQuery.data?.managerId ?? null)

  const formValues = React.useMemo(() => {
    if (!employee) return undefined
    return {
      name: employee.name,
      phoneNumber: employee.phoneNumber ?? "",
      email: employee.email ?? "",
      departmentId: effectiveDepartmentId || undefined,
      designationId: effectiveDesignationId || undefined,
      roleId: effectiveRoleId || undefined,
      managerId: effectiveManagerId,
    }
  }, [
    employee,
    effectiveDepartmentId,
    effectiveDesignationId,
    effectiveRoleId,
    effectiveManagerId,
  ])

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<UpdateEmployeeInput>({
    mode: "all",
    resolver: React.useMemo(
      () => createZodResolver(updateEmployeeSchema, employeeFormMessages),
      []
    ),
    values: formValues,
    defaultValues: {
      name: employee?.name ?? "",
      phoneNumber: employee?.phoneNumber ?? "",
      email: employee?.email ?? "",
      departmentId: effectiveDepartmentId || undefined,
      designationId: effectiveDesignationId || undefined,
      roleId: effectiveRoleId || undefined,
      managerId: effectiveManagerId,
    },
  })

  const [prevEmployeeId, setPrevEmployeeId] = React.useState(employee?.id)
  const initialPhone = parsePhone(employee?.phoneNumber)
  const [country, setCountry] = React.useState<SupportedCountryCode>(
    initialPhone.country
  )
  const [nationalNumber, setNationalNumber] = React.useState(
    initialPhone.national
  )

  if (employee && employee.id !== prevEmployeeId) {
    setPrevEmployeeId(employee.id)
    setCountry(initialPhone.country)
    setNationalNumber(initialPhone.national)
  }

  const selectedDepartmentId = useWatch({ control, name: "departmentId" })
  const selectedDesignationId = useWatch({ control, name: "designationId" })
  const selectedRoleId = useWatch({ control, name: "roleId" })
  const selectedManagerId = useWatch({ control, name: "managerId" })

  const resolvedDepartmentId =
    selectedDepartmentId || effectiveDepartmentId || undefined

  const {
    candidates: managerCandidates,
    isLoading: isManagerCandidatesLoading,
  } = useReportingManagerCandidates({
    departmentId: resolvedDepartmentId,
    excludeEmployeeId: employee?.id,
  })

  React.useEffect(() => {
    if (!open || !resolvedDepartmentId || isManagerCandidatesLoading) return
    const currentManagerId = getValues("managerId")
    if (currentManagerId === undefined || currentManagerId === null) return
    const isCurrentManagerValid = managerCandidates.some(
      (opt) => opt.managerId === currentManagerId
    )
    if (!isCurrentManagerValid) {
      setValue("managerId", undefined, {
        shouldValidate: true,
        shouldDirty: true,
      })
      clearErrors("managerId")
    }
  }, [
    clearErrors,
    getValues,
    isManagerCandidatesLoading,
    managerCandidates,
    open,
    resolvedDepartmentId,
    setValue,
  ])

  const designationsQuery = useDepartmentDesignationsQuery(
    selectedDepartmentId,
    Boolean(selectedDepartmentId)
  )

  const activeDesignations = React.useMemo(() => {
    if (!selectedDepartmentId) return []
    return (designationsQuery.data ?? []).filter(
      (d) => !d.archivedAt || d.id === effectiveDesignationId
    )
  }, [designationsQuery.data, selectedDepartmentId, effectiveDesignationId])

  const selectedDepartment = activeDepartments.find(
    (d) => d.id === selectedDepartmentId
  )
  const selectedDesignation = activeDesignations.find(
    (d) => d.id === selectedDesignationId
  )
  const selectedRole = assignableRoles.find((r) => r.id === selectedRoleId)
  const selectedManager = managerCandidates.find(
    (opt) => opt.managerId === selectedManagerId
  )

  const handleCountryChange = React.useCallback(
    (nextCountry: SupportedCountryCode) => {
      setCountry(nextCountry)
      const e164 = nationalNumber.trim()
        ? normalizeToE164(nationalNumber, nextCountry)
        : ""
      setValue("phoneNumber", e164, { shouldValidate: true })
    },
    [nationalNumber, setValue]
  )

  const handlePhoneChange = React.useCallback(
    (text: string) => {
      let targetCountry = country
      if (text.trim().startsWith("+")) {
        const matched = getCountryByPhone(text)
        if (matched) {
          targetCountry = matched.code
          setCountry(matched.code)
        }
      }
      const national = toNationalNumber(text, targetCountry)
      setNationalNumber(national)
      const e164 = national ? normalizeToE164(national, targetCountry) : ""
      setValue("phoneNumber", e164, { shouldValidate: true })
    },
    [country, setValue]
  )

  const currentE164 = nationalNumber.trim()
    ? normalizeToE164(nationalNumber, country)
    : ""
  const isPhoneValid = Boolean(currentE164 && isValidE164(currentE164))

  React.useEffect(() => {
    if (!open || !isPhoneValid || !employee) return
    if (currentE164 === employee.phoneNumber) {
      clearErrors("phoneNumber")
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await employeeApi.checkAvailability(
          {
            phoneNumber: currentE164,
            excludeUserId: employee.id,
          },
          { signal: controller.signal }
        )
        if (controller.signal.aborted) return
        if (!res.phoneAvailable) {
          setError("phoneNumber", {
            message: t("employee.create.phoneTaken"),
          })
        } else {
          clearErrors("phoneNumber")
        }
      } catch {}
    }, 350)

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [clearErrors, currentE164, employee, isPhoneValid, open, setError, t])

  const watchedEmail = useWatch({ control, name: "email" })
  const trimmedEmail = (watchedEmail ?? "").trim()
  const isEmailValid = Boolean(
    trimmedEmail && z.string().email().safeParse(trimmedEmail).success
  )

  React.useEffect(() => {
    if (!open || !isEmailValid || !employee) return
    if (trimmedEmail.toLowerCase() === employee.email?.toLowerCase()) {
      clearErrors("email")
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await employeeApi.checkAvailability(
          {
            email: trimmedEmail.toLowerCase(),
            excludeUserId: employee.id,
          },
          { signal: controller.signal }
        )
        if (controller.signal.aborted) return
        if (!res.emailAvailable) {
          setError("email", {
            message: t("employee.create.emailTaken"),
          })
        } else {
          clearErrors("email")
        }
      } catch {}
    }, 350)

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [clearErrors, employee, isEmailValid, open, setError, t, trimmedEmail])

  const isBusy = isSubmitting || internalSubmitting || updateMutation.isPending

  const handleClose = React.useCallback(
    (nextOpen: boolean) => {
      if (isBusy) return
      if (!nextOpen) {
        Keyboard.dismiss()
        setServerError(null)
      }
      onOpenChange(nextOpen)
    },
    [isBusy, onOpenChange]
  )

  const onValidSubmit = async (data: UpdateEmployeeInput) => {
    if (!employee) return
    Keyboard.dismiss()
    setServerError(null)
    setInternalSubmitting(true)
    try {
      if (onSubmit) {
        await onSubmit(employee.id, data)
      } else {
        const res = await updateMutation.mutateAsync({
          id: employee.id,
          input: data,
        })
        toast.success(t("employee.notifications.updated", { name: res.name }), {
          position: "top",
        })
      }
      handleClose(false)
      onSuccess?.()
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
      const message = getErrorMessage(err, t("employee.edit.title"))
      toast.error(message, { position: "top" })
      setServerError(message)
    } finally {
      setInternalSubmitting(false)
    }
  }

  if (!employee) return null

  return (
    <>
      <BottomSheet
        open={open}
        onOpenChange={handleClose}
        snapPoints={["85%"]}
        dismissible={!isBusy}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />

        <BottomSheet.Header>
          <View className="flex-1 pr-2">
            <BottomSheet.Title>{t("employee.edit.title")}</BottomSheet.Title>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-0.5"
              numberOfLines={1}
            >
              {employee.name}
            </Typography>
          </View>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>

        <BottomSheet.Body>
          <View className="gap-4 pb-2">
            {serverError ? (
              <View
                className="flex-row items-center gap-2 rounded-card bg-status-rejected-bg p-3"
                testID="edit-employee-server-error"
              >
                <Icon name="WarningCircle" size={16} color="status-rejected" />
                <Typography
                  variant="caption-12"
                  color="status-rejected"
                  className="flex-1"
                >
                  {serverError}
                </Typography>
              </View>
            ) : null}

            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field invalid={Boolean(errors.name)}>
                  <Field.Label required>
                    {t("employee.create.nameLabel")}
                  </Field.Label>
                  <Input
                    value={value ?? ""}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder={t("employee.create.namePlaceholder")}
                    autoCapitalize="words"
                    autoComplete="name"
                    testID="edit-employee-name-input"
                  />
                  {errors.name?.message ? (
                    <Field.Error>{errors.name.message}</Field.Error>
                  ) : null}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="phoneNumber"
              render={() => (
                <Field invalid={Boolean(errors.phoneNumber)}>
                  <Field.Label required>
                    {t("employee.create.phoneLabel")}
                  </Field.Label>
                  <CountryPicker
                    value={country}
                    onValueChange={handleCountryChange}
                  >
                    <View className="flex-row items-center gap-2">
                      <CountryPicker.Trigger
                        variant="secondary"
                        size="md"
                        className="h-[48px] min-h-[48px] flex-row items-center gap-1.5 px-3"
                        testID="edit-employee-country-trigger"
                      >
                        {({ selectedCountry }) => (
                          <View className="flex-row items-center gap-1.5">
                            <Typography variant="body-14">
                              {selectedCountry?.flag}
                            </Typography>
                            <Typography variant="body-14-medium" color="text">
                              {selectedCountry?.dial}
                            </Typography>
                            <Icon
                              name="CaretDown"
                              size={14}
                              color="text-muted"
                            />
                          </View>
                        )}
                      </CountryPicker.Trigger>

                      <View className="flex-1">
                        <Input
                          value={nationalNumber}
                          onChangeText={handlePhoneChange}
                          placeholder={
                            COUNTRIES[country]?.placeholder ?? "98765 43210"
                          }
                          keyboardType="phone-pad"
                          autoComplete="tel-national"
                          testID="edit-employee-phone-input"
                        />
                      </View>
                    </View>

                    <CountryPicker.Content
                      title={t("employee.create.phoneLabel")}
                    >
                      <CountryPicker.List />
                    </CountryPicker.Content>
                  </CountryPicker>
                  {errors.phoneNumber?.message ? (
                    <Field.Error>{errors.phoneNumber.message}</Field.Error>
                  ) : null}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field invalid={Boolean(errors.email)}>
                  <Field.Label required>
                    {t("employee.create.emailLabel")}
                  </Field.Label>
                  <Input
                    value={value ?? ""}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder={t("employee.create.emailPlaceholder")}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    testID="edit-employee-email-input"
                  />
                  {errors.email?.message ? (
                    <Field.Error>{errors.email.message}</Field.Error>
                  ) : null}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="departmentId"
              render={() => (
                <Field invalid={Boolean(errors.departmentId)}>
                  <Field.Label required>
                    {t("employee.create.departmentLabel")}
                  </Field.Label>
                  <Button
                    variant="secondary"
                    aria-selected={Boolean(selectedDepartment)}
                    accessibilityLabel={
                      selectedDepartment?.name ??
                      t("employee.create.departmentPlaceholder")
                    }
                    onPress={() => setDepartmentPickerOpen(true)}
                    className="h-[48px] min-h-[48px] w-full flex-row items-center justify-between rounded-button px-4"
                    testID="edit-employee-department-trigger"
                  >
                    <Typography
                      variant="body-14"
                      color={selectedDepartment ? "text" : "text-muted"}
                    >
                      {selectedDepartment?.name ??
                        t("employee.create.departmentPlaceholder")}
                    </Typography>
                    <Icon name="CaretDown" size={16} color="text-muted" />
                  </Button>
                  {errors.departmentId?.message ? (
                    <Field.Error>{errors.departmentId.message}</Field.Error>
                  ) : null}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="designationId"
              render={() => (
                <Field invalid={Boolean(errors.designationId)}>
                  <Field.Label required>
                    {t("employee.create.designationLabel")}
                  </Field.Label>
                  <Button
                    variant="secondary"
                    disabled={!selectedDepartmentId}
                    aria-selected={Boolean(selectedDesignation)}
                    accessibilityLabel={
                      selectedDesignation?.name ??
                      (selectedDepartmentId
                        ? t("employee.create.designationPlaceholder")
                        : t("employee.create.designationSelectDepartmentFirst"))
                    }
                    onPress={() => setDesignationPickerOpen(true)}
                    className="h-[48px] min-h-[48px] w-full flex-row items-center justify-between rounded-button px-4"
                    testID="edit-employee-designation-trigger"
                  >
                    <Typography
                      variant="body-14"
                      color={selectedDesignation ? "text" : "text-muted"}
                    >
                      {selectedDesignation?.name ??
                        (selectedDepartmentId
                          ? t("employee.create.designationPlaceholder")
                          : t(
                              "employee.create.designationSelectDepartmentFirst"
                            ))}
                    </Typography>
                    <Icon name="CaretDown" size={16} color="text-muted" />
                  </Button>
                  {errors.designationId?.message ? (
                    <Field.Error>{errors.designationId.message}</Field.Error>
                  ) : null}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="roleId"
              render={() => (
                <Field invalid={Boolean(errors.roleId)}>
                  <Field.Label required>
                    {t("employee.create.roleLabel")}
                  </Field.Label>
                  <Button
                    variant="secondary"
                    aria-selected={Boolean(selectedRole)}
                    accessibilityLabel={
                      selectedRole?.name ?? t("employee.create.rolePlaceholder")
                    }
                    onPress={() => setRolePickerOpen(true)}
                    className="h-[48px] min-h-[48px] w-full flex-row items-center justify-between rounded-button px-4"
                    testID="edit-employee-role-trigger"
                  >
                    <Typography
                      variant="body-14"
                      color={selectedRole ? "text" : "text-muted"}
                    >
                      {selectedRole?.name ??
                        t("employee.create.rolePlaceholder")}
                    </Typography>
                    <Icon name="CaretDown" size={16} color="text-muted" />
                  </Button>
                  {errors.roleId?.message ? (
                    <Field.Error>{errors.roleId.message}</Field.Error>
                  ) : null}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="managerId"
              render={() => (
                <ManagerPickerField
                  selectedManager={selectedManager}
                  disabled={!resolvedDepartmentId}
                  departmentSelected={Boolean(resolvedDepartmentId)}
                  errorMessage={errors.managerId?.message}
                  onOpenPicker={() => setManagerPickerOpen(true)}
                  testID="edit-employee-manager-trigger"
                />
              )}
            />
          </View>
        </BottomSheet.Body>

        <BottomSheet.Footer className="border-t-0 border-transparent">
          <Button
            variant="secondary"
            className="flex-1"
            disabled={isBusy}
            onPress={() => handleClose(false)}
            testID="edit-employee-cancel-btn"
          >
            <Button.Label>{t("common.actions.cancel")}</Button.Label>
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            loading={isBusy}
            onPress={() => void handleSubmit(onValidSubmit)()}
            testID="edit-employee-submit-btn"
          >
            <Button.Label>{t("common.actions.save")}</Button.Label>
          </Button>
        </BottomSheet.Footer>
      </BottomSheet>

      <BottomSheet
        open={departmentPickerOpen}
        onOpenChange={setDepartmentPickerOpen}
        snapPoints={["50%", "80%"]}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>
            {t("employee.create.departmentLabel")}
          </BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <View className="gap-1 py-1" testID="edit-department-picker-list">
            {activeDepartments.map((dept) => {
              const isSelected = dept.id === selectedDepartmentId
              return (
                <Button
                  key={dept.id}
                  variant="ghost"
                  accessibilityRole="radio"
                  aria-selected={isSelected}
                  onPress={() => {
                    if (selectedDepartmentId !== dept.id) {
                      setValue("departmentId", dept.id, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                      clearErrors("departmentId")
                      setServerError(null)
                      const currentDesigId = getValues("designationId")
                      if (currentDesigId) {
                        setValue("designationId", "", {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                        clearErrors("designationId")
                      }
                      const currentManagerId = getValues("managerId")
                      if (
                        typeof currentManagerId === "string" &&
                        currentManagerId
                      ) {
                        setValue("managerId", undefined, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                        clearErrors("managerId")
                      }
                    }
                    setDepartmentPickerOpen(false)
                  }}
                  className={`h-12 w-full flex-row items-center justify-between rounded-button px-4 ${
                    isSelected ? "bg-surface" : ""
                  }`}
                  testID={`edit-dept-option-${dept.id}`}
                >
                  <Typography
                    variant={isSelected ? "body-14-medium" : "body-14"}
                    color={isSelected ? "brand" : "text"}
                  >
                    {dept.name}
                  </Typography>
                  {isSelected ? (
                    <Icon name="Check" size={16} color="brand" />
                  ) : null}
                </Button>
              )
            })}
          </View>
        </BottomSheet.Body>
      </BottomSheet>

      <BottomSheet
        open={designationPickerOpen}
        onOpenChange={setDesignationPickerOpen}
        snapPoints={["50%", "80%"]}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>
            {t("employee.create.designationLabel")}
          </BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <View className="gap-1 py-1" testID="edit-designation-picker-list">
            {activeDesignations.map((desig) => {
              const isSelected = desig.id === selectedDesignationId
              return (
                <Button
                  key={desig.id}
                  variant="ghost"
                  accessibilityRole="radio"
                  aria-selected={isSelected}
                  onPress={() => {
                    setValue("designationId", desig.id, {
                      shouldValidate: true,
                    })
                    setDesignationPickerOpen(false)
                  }}
                  className={`h-12 w-full flex-row items-center justify-between rounded-button px-4 ${
                    isSelected ? "bg-surface" : ""
                  }`}
                  testID={`edit-desig-option-${desig.id}`}
                >
                  <Typography
                    variant={isSelected ? "body-14-medium" : "body-14"}
                    color={isSelected ? "brand" : "text"}
                  >
                    {desig.name}
                  </Typography>
                  {isSelected ? (
                    <Icon name="Check" size={16} color="brand" />
                  ) : null}
                </Button>
              )
            })}
          </View>
        </BottomSheet.Body>
      </BottomSheet>

      <BottomSheet
        open={rolePickerOpen}
        onOpenChange={setRolePickerOpen}
        snapPoints={["50%", "80%"]}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>
            {t("employee.create.roleLabel")}
          </BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <View className="gap-1 py-1" testID="edit-role-picker-list">
            {assignableRoles.map((r) => {
              const isSelected = r.id === selectedRoleId
              return (
                <Button
                  key={r.id}
                  variant="ghost"
                  accessibilityRole="radio"
                  aria-selected={isSelected}
                  onPress={() => {
                    setValue("roleId", r.id, { shouldValidate: true })
                    setRolePickerOpen(false)
                  }}
                  className={`h-12 w-full flex-row items-center justify-between rounded-button px-4 ${
                    isSelected ? "bg-surface" : ""
                  }`}
                  testID={`edit-role-option-${r.id}`}
                >
                  <Typography
                    variant={isSelected ? "body-14-medium" : "body-14"}
                    color={isSelected ? "brand" : "text"}
                  >
                    {r.name}
                  </Typography>
                  {isSelected ? (
                    <Icon name="Check" size={16} color="brand" />
                  ) : null}
                </Button>
              )
            })}
          </View>
        </BottomSheet.Body>
      </BottomSheet>

      <ManagerPickerSheet
        open={managerPickerOpen}
        onOpenChange={setManagerPickerOpen}
        candidates={managerCandidates}
        selectedManagerId={selectedManagerId}
        onSelect={(managerId) => {
          setValue("managerId", managerId, {
            shouldValidate: true,
            shouldDirty: true,
          })
          clearErrors("managerId")
          setServerError(null)
        }}
        testIDPrefix="edit-employee"
      />
    </>
  )
}

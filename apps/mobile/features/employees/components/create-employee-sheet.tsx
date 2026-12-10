import {
  createEmployeeSchema,
  DEFAULT_EMPLOYEE_ROLE_ID,
  employeeFormMessages,
  type CreateEmployeeInput,
} from "@krew/contracts-employee"
import { applyApiFormError, getErrorMessage } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import {
  COUNTRIES,
  getCountryByPhone,
  isValidE164,
  normalizeToE164,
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
import { useCreateEmployeeMutation } from "../api/employee-queries"
import {
  ManagerPickerField,
  ManagerPickerSheet,
  useReportingManagerCandidates,
} from "./manager-picker-sheet"

export interface CreateEmployeeSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
  onSubmit?: (input: CreateEmployeeInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateEmployeeSheet({
  open,
  onOpenChange,
  onSuccess,
  onSubmit,
  isSubmitting = false,
}: CreateEmployeeSheetProps) {
  const { t } = useT()
  const createMutation = useCreateEmployeeMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [internalSubmitting, setInternalSubmitting] = React.useState(false)

  const [country, setCountry] = React.useState<SupportedCountryCode>("IN")
  const [nationalNumber, setNationalNumber] = React.useState("")

  const [departmentPickerOpen, setDepartmentPickerOpen] = React.useState(false)
  const [designationPickerOpen, setDesignationPickerOpen] =
    React.useState(false)
  const [rolePickerOpen, setRolePickerOpen] = React.useState(false)
  const [managerPickerOpen, setManagerPickerOpen] = React.useState(false)

  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const rolesQuery = useRolesQuery()

  const activeDepartments = React.useMemo(() => {
    return (departmentsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [departmentsQuery.data])

  const assignableRoles = React.useMemo(() => {
    return (rolesQuery.data ?? []).filter((r) => !r.locked)
  }, [rolesQuery.data])

  const defaultRoleId = React.useMemo(() => {
    const empRole = assignableRoles.find(
      (r) => r.id === DEFAULT_EMPLOYEE_ROLE_ID
    )
    return empRole?.id ?? assignableRoles[0]?.id ?? ""
  }, [assignableRoles])

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<CreateEmployeeInput>({
    mode: "all",
    resolver: React.useMemo(
      () => createZodResolver(createEmployeeSchema, employeeFormMessages),
      []
    ),
    defaultValues: {
      name: "",
      phoneNumber: "",
      email: "",
      departmentId: "",
      designationId: "",
      roleId: defaultRoleId,
      managerId: undefined,
      image: null,
    },
  })

  React.useEffect(() => {
    if (defaultRoleId) {
      setValue("roleId", defaultRoleId)
    }
  }, [defaultRoleId, setValue])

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
  }, [clearErrors, currentE164, isPhoneValid, open, setError, t])

  const watchedEmail = useWatch({ control, name: "email" })
  const trimmedEmail = (watchedEmail ?? "").trim()
  const isEmailValid = Boolean(
    trimmedEmail && z.email().safeParse(trimmedEmail).success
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
  }, [clearErrors, isEmailValid, open, setError, t, trimmedEmail])

  const selectedDepartmentId = useWatch({ control, name: "departmentId" })
  const selectedDesignationId = useWatch({ control, name: "designationId" })
  const selectedRoleId = useWatch({ control, name: "roleId" })
  const selectedManagerId = useWatch({ control, name: "managerId" })

  const {
    candidates: managerCandidates,
    isLoading: isManagerCandidatesLoading,
  } = useReportingManagerCandidates({
    departmentId: selectedDepartmentId,
  })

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
        { shouldValidate: true }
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

  const designationsQuery = useDepartmentDesignationsQuery(
    selectedDepartmentId,
    Boolean(selectedDepartmentId)
  )

  const activeDesignations = React.useMemo(() => {
    if (!selectedDepartmentId) return []
    return (designationsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [designationsQuery.data, selectedDepartmentId])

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

  const isBusy = isSubmitting || internalSubmitting || createMutation.isPending

  const handleClose = React.useCallback(
    (nextOpen: boolean) => {
      if (isBusy) return
      if (!nextOpen) {
        Keyboard.dismiss()
        setServerError(null)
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
        setCountry("IN")
        setNationalNumber("")
      }
      onOpenChange(nextOpen)
    },
    [defaultRoleId, isBusy, onOpenChange, reset]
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

  const onValidSubmit = async (data: CreateEmployeeInput) => {
    Keyboard.dismiss()
    setServerError(null)
    setInternalSubmitting(true)
    try {
      if (onSubmit) {
        await onSubmit(data)
      } else {
        const res = await createMutation.mutateAsync(data)
        toast.success(t("employee.notifications.created", { name: res.name }), {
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
      const message = getErrorMessage(err, t("employee.create.title"))
      toast.error(message, { position: "top" })
      setServerError(message)
    } finally {
      setInternalSubmitting(false)
    }
  }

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
            <BottomSheet.Title>{t("employee.create.title")}</BottomSheet.Title>
          </View>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>

        <BottomSheet.Body>
          <View className="gap-4 pb-2">
            {serverError ? (
              <View
                className="flex-row items-center gap-2 rounded-card bg-status-rejected-bg p-3"
                testID="create-employee-server-error"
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
                    testID="create-employee-name-input"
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
                        testID="create-employee-country-trigger"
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
                          testID="create-employee-phone-input"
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
                    testID="create-employee-email-input"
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
                    testID="create-employee-department-trigger"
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
                    testID="create-employee-designation-trigger"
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
                    testID="create-employee-role-trigger"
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
                  disabled={!selectedDepartmentId}
                  departmentSelected={Boolean(selectedDepartmentId)}
                  errorMessage={errors.managerId?.message}
                  onOpenPicker={() => setManagerPickerOpen(true)}
                  testID="create-employee-manager-trigger"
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
            testID="create-employee-cancel-btn"
          >
            <Button.Label>{t("common.actions.cancel")}</Button.Label>
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            loading={isBusy}
            onPress={() => void handleSubmit(onValidSubmit)()}
            testID="create-employee-submit-btn"
          >
            <Button.Label>{t("common.actions.create")}</Button.Label>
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
          <View className="gap-1 py-1" testID="department-picker-list">
            {activeDepartments.map((dept) => {
              const isSelected = dept.id === selectedDepartmentId
              return (
                <Button
                  key={dept.id}
                  variant="ghost"
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={dept.name}
                  onPress={() => {
                    if (selectedDepartmentId !== dept.id) {
                      setValue("departmentId", dept.id, {
                        shouldValidate: true,
                      })
                      clearErrors("departmentId")
                      setServerError(null)
                      const currentDesigId = getValues("designationId")
                      if (currentDesigId) {
                        setValue("designationId", "", {
                          shouldValidate: true,
                        })
                        clearErrors("designationId")
                      }
                      const currentManagerId = getValues("managerId")
                      if (
                        typeof currentManagerId === "string" &&
                        currentManagerId
                      ) {
                        setValue(
                          "managerId",
                          undefined as unknown as CreateEmployeeInput["managerId"],
                          { shouldValidate: true }
                        )
                        clearErrors("managerId")
                      }
                    }
                    setDepartmentPickerOpen(false)
                  }}
                  className="min-h-[48px] w-full flex-row items-center justify-between rounded-button px-3 py-2"
                  testID={`create-employee-department-option-${dept.id}`}
                >
                  <Typography variant="body-14" color="text">
                    {dept.name}
                  </Typography>
                  {isSelected ? (
                    <Icon name="Check" size={18} color="brand" />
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
          <View className="gap-1 py-1" testID="designation-picker-list">
            {activeDesignations.map((desig) => {
              const isSelected = desig.id === selectedDesignationId
              return (
                <Button
                  key={desig.id}
                  variant="ghost"
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={desig.name}
                  onPress={() => {
                    setValue("designationId", desig.id, {
                      shouldValidate: true,
                    })
                    setDesignationPickerOpen(false)
                  }}
                  className="min-h-[48px] w-full flex-row items-center justify-between rounded-button px-3 py-2"
                  testID={`create-employee-designation-option-${desig.id}`}
                >
                  <Typography variant="body-14" color="text">
                    {desig.name}
                  </Typography>
                  {isSelected ? (
                    <Icon name="Check" size={18} color="brand" />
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
          <View className="gap-1 py-1" testID="role-picker-list">
            {assignableRoles.map((role) => {
              const isSelected = role.id === selectedRoleId
              return (
                <Button
                  key={role.id}
                  variant="ghost"
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={role.name}
                  onPress={() => {
                    setValue("roleId", role.id, { shouldValidate: true })
                    setRolePickerOpen(false)
                  }}
                  className="min-h-[48px] w-full flex-row items-center justify-between rounded-button px-3 py-2"
                  testID={`create-employee-role-option-${role.id}`}
                >
                  <Typography variant="body-14" color="text">
                    {role.name}
                  </Typography>
                  {isSelected ? (
                    <Icon name="Check" size={18} color="brand" />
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
          setValue("managerId", managerId, { shouldValidate: true })
          clearErrors("managerId")
          setServerError(null)
        }}
        testIDPrefix="create-employee"
      />
    </>
  )
}

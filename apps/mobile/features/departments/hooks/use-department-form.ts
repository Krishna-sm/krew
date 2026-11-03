import {
  createDepartmentSchema,
  departmentFormMessages,
  type CreateDepartmentInput,
  type DepartmentSummaryResponse,
} from "@krew/contracts-department"
import { applyApiFormError } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { type TextInputHandle } from "@krew/ui-native/components/input"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import {
  useForm,
  type Control,
  type FieldErrors,
  type UseFormClearErrors,
  type UseFormReset,
  type UseFormSetError,
} from "react-hook-form"
import { Keyboard } from "react-native"
import {
  useAddDepartmentMutation,
  useUpdateDepartmentMutation,
} from "../api/department-queries"

export interface UseDepartmentFormOptions {
  open: boolean
  onOpenChange: (open: boolean) => void
  department?: DepartmentSummaryResponse | null
  onSubmit?: (data: CreateDepartmentInput) => Promise<void> | void
  isSubmitting?: boolean
}

export interface UseDepartmentFormReturn {
  control: Control<CreateDepartmentInput>
  errors: FieldErrors<CreateDepartmentInput>
  serverError: string | null
  setServerError: (error: string | null) => void
  clearErrors: UseFormClearErrors<CreateDepartmentInput>
  setError: UseFormSetError<CreateDepartmentInput>
  reset: UseFormReset<CreateDepartmentInput>
  isBusy: boolean
  isEdit: boolean
  title: string
  submitLabel: string
  handleClose: (nextOpen: boolean) => void
  handleFormSubmit: () => void
  codeInputRef: React.RefObject<TextInputHandle | null>
  descInputRef: React.RefObject<TextInputHandle | null>
}

export function useDepartmentForm({
  open,
  onOpenChange,
  department,
  onSubmit,
  isSubmitting,
}: UseDepartmentFormOptions): UseDepartmentFormReturn {
  const { t } = useT()
  const isEdit = Boolean(department)

  const addMutation = useAddDepartmentMutation()
  const updateMutation = useUpdateDepartmentMutation()
  const isBusy =
    isSubmitting ?? (isEdit ? updateMutation.isPending : addMutation.isPending)

  const [serverError, setServerError] = React.useState<string | null>(null)

  const codeInputRef = React.useRef<TextInputHandle>(null)
  const descInputRef = React.useRef<TextInputHandle>(null)

  const {
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreateDepartmentInput>({
    mode: "all",
    resolver: createZodResolver(createDepartmentSchema, departmentFormMessages),
    values: department
      ? {
          name: department.name,
          code: department.code,
          description: department.description ?? "",
        }
      : undefined,
    defaultValues: {
      name: "",
      code: "",
      description: "",
    },
  })

  const handleClose = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        Keyboard.dismiss()
        setServerError(null)
        reset({
          name: "",
          code: "",
          description: "",
        })
      }
      onOpenChange(nextOpen)
    },
    [onOpenChange, reset]
  )

  const handleFormSubmit = React.useCallback(
    (data: CreateDepartmentInput) => {
      return (async () => {
        Keyboard.dismiss()
        setServerError(null)
        try {
          if (onSubmit) {
            await onSubmit(data)
            handleClose(false)
          } else if (isEdit && department) {
            await updateMutation.mutateAsync({
              id: department.id,
              input: {
                name: data.name,
                code: data.code,
                description: data.description || null,
              },
            })
            toast.success(t("department.toast.updated"))
            handleClose(false)
          } else {
            await addMutation.mutateAsync(data)
            toast.success(t("department.toast.created"))
            handleClose(false)
          }
        } catch (err: unknown) {
          applyApiFormError(err, {
            setError,
            setServerError,
            fieldMap: {
              DEPARTMENT_NAME_EXISTS: "name",
              DEPARTMENT_SLUG_EXISTS: "name",
              DEPARTMENT_CODE_EXISTS: "code",
            },
            messageMap: {
              DEPARTMENT_NAME_EXISTS: t("department.errors.nameExists"),
              DEPARTMENT_SLUG_EXISTS: t("department.errors.nameExists"),
              DEPARTMENT_CODE_EXISTS: t("department.errors.codeExists"),
            },
            fallbackMessage: t("department.errors.resourceExists"),
            action: isEdit ? "update department" : "create department",
            onServerError: (msg) => {
              toast.error(msg, { position: "top" })
            },
          })
        }
      })()
    },
    [
      onSubmit,
      isEdit,
      department,
      handleClose,
      updateMutation,
      addMutation,
      t,
      setError,
      setServerError,
    ]
  )

  const title = isEdit
    ? t("department.edit.title")
    : t("department.create.title")

  const submitLabel = isBusy
    ? isEdit
      ? t("department.edit.submitting")
      : t("department.create.submitting")
    : isEdit
      ? t("department.edit.submit")
      : t("department.create.submit")

  return {
    control,
    errors,
    serverError,
    setServerError,
    clearErrors,
    setError,
    reset,
    isBusy,
    isEdit,
    title,
    submitLabel,
    handleClose,
    handleFormSubmit: () => void handleSubmit(handleFormSubmit)(),
    codeInputRef,
    descInputRef,
  }
}

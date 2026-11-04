import {
  createDesignationSchema,
  designationFormMessages,
  type CreateDesignationInput,
  type DesignationSummaryResponse,
} from "@krew/contracts-designation"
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
  useAddDesignationMutation,
  useUpdateDesignationMutation,
} from "../api/designation-queries"

export interface UseDesignationFormOptions {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation?: DesignationSummaryResponse | null
  onSubmit?: (data: CreateDesignationInput) => Promise<void> | void
  isSubmitting?: boolean
}

export interface UseDesignationFormReturn {
  control: Control<CreateDesignationInput>
  errors: FieldErrors<CreateDesignationInput>
  serverError: string | null
  setServerError: (error: string | null) => void
  clearErrors: UseFormClearErrors<CreateDesignationInput>
  setError: UseFormSetError<CreateDesignationInput>
  reset: UseFormReset<CreateDesignationInput>
  isBusy: boolean
  isEdit: boolean
  title: string
  submitLabel: string
  handleClose: (nextOpen: boolean) => void
  handleFormSubmit: () => void
  descInputRef: React.RefObject<TextInputHandle | null>
}

export function useDesignationForm({
  open,
  onOpenChange,
  designation,
  onSubmit,
  isSubmitting,
}: UseDesignationFormOptions): UseDesignationFormReturn {
  const { t } = useT()
  const isEdit = Boolean(designation)

  const addMutation = useAddDesignationMutation()
  const updateMutation = useUpdateDesignationMutation()
  const isBusy =
    isSubmitting ?? (isEdit ? updateMutation.isPending : addMutation.isPending)

  const [serverError, setServerError] = React.useState<string | null>(null)
  const descInputRef = React.useRef<TextInputHandle>(null)

  const {
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreateDesignationInput>({
    mode: "all",
    resolver: createZodResolver(
      createDesignationSchema,
      designationFormMessages
    ),
    values: designation
      ? {
          name: designation.name,
          description: designation.description ?? "",
        }
      : undefined,
    defaultValues: {
      name: "",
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
          description: "",
        })
      }
      onOpenChange(nextOpen)
    },
    [onOpenChange, reset]
  )

  const handleFormSubmit = React.useCallback(
    (data: CreateDesignationInput) => {
      return (async () => {
        Keyboard.dismiss()
        setServerError(null)
        try {
          if (onSubmit) {
            await onSubmit(data)
            handleClose(false)
          } else if (isEdit && designation) {
            await updateMutation.mutateAsync({
              id: designation.id,
              input: {
                name: data.name,
                description: data.description || null,
              },
            })
            toast.success(t("designation.toast.updated"))
            handleClose(false)
          } else {
            await addMutation.mutateAsync(data)
            toast.success(t("designation.toast.created"))
            handleClose(false)
          }
        } catch (err: unknown) {
          applyApiFormError(err, {
            setError,
            setServerError,
            fieldMap: {
              DESIGNATION_NAME_EXISTS: "name",
            },
            messageMap: {
              DESIGNATION_NAME_EXISTS: t("designation.errors.nameExists"),
            },
            fallbackMessage: t("designation.errors.nameExists"),
            action: isEdit ? "update designation" : "create designation",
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
      designation,
      handleClose,
      updateMutation,
      addMutation,
      t,
      setError,
      setServerError,
    ]
  )

  const title = isEdit
    ? t("designation.edit.title")
    : t("designation.create.title")

  const submitLabel = isEdit
    ? t("designation.edit.submit")
    : t("designation.create.submit")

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
    handleFormSubmit: handleSubmit(handleFormSubmit),
    descInputRef,
  }
}

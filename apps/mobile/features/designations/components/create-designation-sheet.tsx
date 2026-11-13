import type { CreateDesignationInput } from "@krew/contracts-designation"

import { DesignationFormSheet } from "./designation-form-sheet"

export interface CreateDesignationSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  departmentId?: string
  onSubmit?: (data: CreateDesignationInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateDesignationSheet(props: CreateDesignationSheetProps) {
  return DesignationFormSheet({
    ...props,
    designation: null,
    testIDPrefix: "create-designation",
  })
}

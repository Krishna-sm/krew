import type { CreateDepartmentInput } from "@krew/contracts-department"

import { DepartmentFormSheet } from "./department-form-sheet"

export interface CreateDepartmentSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit?: (data: CreateDepartmentInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateDepartmentSheet(props: CreateDepartmentSheetProps) {
  return DepartmentFormSheet({
    ...props,
    department: null,
    testIDPrefix: "create-department",
  })
}

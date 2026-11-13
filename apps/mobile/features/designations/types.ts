import type { DesignationSummaryResponse } from "@krew/contracts-designation"

export type DesignationStatusTab = "active" | "archived"

export interface DeleteDesignationAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation: DesignationSummaryResponse | null
  onSuccess?: () => void
  onConfirm?: (id: string) => Promise<void> | void
  isSubmitting?: boolean
}

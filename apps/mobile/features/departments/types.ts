import type {
  ArchiveDepartmentInput,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"

export type DepartmentStatusTab = "active" | "archived"

export type {
  ArchiveDepartmentInput,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
  UpdateDepartmentInput,
}

export interface DepartmentsScreenProps {
  onCreatePress?: () => void
  onDepartmentPress?: (department: DepartmentSummaryResponse) => void
  onEditPress?: (department: DepartmentSummaryResponse) => void
  onArchivePress?: (department: DepartmentSummaryResponse) => void
  onDeletePress?: (department: DepartmentSummaryResponse) => void
  onRestorePress?: (department: DepartmentSummaryResponse) => void
}

export interface DepartmentCardProps {
  department: DepartmentSummaryResponse
  onPress?: (department: DepartmentSummaryResponse) => void
  onEditPress?: (department: DepartmentSummaryResponse) => void
  onArchivePress?: (department: DepartmentSummaryResponse) => void
  onDeletePress?: (department: DepartmentSummaryResponse) => void
  onRestorePress?: (department: DepartmentSummaryResponse) => void
}

export interface DeleteDepartmentAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department: DepartmentSummaryResponse | null
  onSuccess?: () => void
  onConfirm?: (id: string) => Promise<void> | void
  isSubmitting?: boolean
}

export interface DepartmentFilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  status?: DepartmentStatusTab
  onApply: (filters: { status?: DepartmentStatusTab }) => void
}

import type {
  ArchiveEmployeeInput,
  ArchiveEmployeeResponse,
  CheckEmployeeAvailabilityQuery,
  CreateEmployeeInput,
  EmployeeAvailabilityResponse,
  EmployeeIdParam,
  EmployeeListResponse,
  EmployeeResponse,
  EmployeeSummaryResponse,
  GetEmployeesQuery,
  UnarchiveEmployeeResponse,
  UpdateEmployeeInput,
} from "@krew/contracts-employee"
import type * as React from "react"

export type EmployeeStatusTab = "active" | "archived"

export type EmployeeIdentity = {
  id: string
  name: string
}

export type {
  ArchiveEmployeeInput,
  ArchiveEmployeeResponse,
  CheckEmployeeAvailabilityQuery,
  CreateEmployeeInput,
  EmployeeAvailabilityResponse,
  EmployeeIdParam,
  EmployeeListResponse,
  EmployeeResponse,
  EmployeeSummaryResponse,
  GetEmployeesQuery,
  UnarchiveEmployeeResponse,
  UpdateEmployeeInput,
}

export interface EmployeesScreenProps {
  onCreatePress?: () => void
  onEmployeePress?: (employee: EmployeeSummaryResponse) => void
  onEditPress?: (employee: EmployeeSummaryResponse) => void
  onArchivePress?: (employee: EmployeeSummaryResponse) => void
  onDeletePress?: (employee: EmployeeSummaryResponse) => void
  onRestorePress?: (employee: EmployeeSummaryResponse) => void
}

export interface EmployeeDetailScreenProps {
  employeeId: string
  onBackPress?: () => void
  onEditPress?: (employee: EmployeeResponse) => void
  onArchivePress?: (employee: EmployeeResponse) => void
  onDeletePress?: (employee: EmployeeResponse) => void
  onRestorePress?: (employee: EmployeeResponse) => void
}

export interface EmployeeCardProps {
  employee: EmployeeSummaryResponse
  onPress?: (employee: EmployeeSummaryResponse) => void
  onEditPress?: (employee: EmployeeSummaryResponse) => void
  onArchivePress?: (employee: EmployeeSummaryResponse) => void
  onDeletePress?: (employee: EmployeeSummaryResponse) => void
  onRestorePress?: (employee: EmployeeSummaryResponse) => void
}

export interface EmployeeActionMenuProps {
  employee: EmployeeIdentity | null
  onEditPress?: () => void
  onArchivePress?: () => void
  onDeletePress?: () => void
  trigger?: React.ReactNode
  testID?: string
}

export interface ArchiveEmployeeSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: EmployeeIdentity | null
  onSuccess?: () => void
  onConfirm?: (id: string, remark?: string) => Promise<void> | void
  isSubmitting?: boolean
}

export interface DeleteEmployeeAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: EmployeeIdentity | null
  onSuccess?: () => void
  onConfirm?: (id: string) => Promise<void> | void
  isSubmitting?: boolean
}

export interface RestoreEmployeeAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: EmployeeIdentity | null
  onSuccess?: () => void
  onConfirm?: (id: string) => Promise<void> | void
  isSubmitting?: boolean
}

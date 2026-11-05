import type {
  Action,
  CreateRoleInput,
  DeleteRoleResponse,
  Resource,
  RolePolicies,
  RoleResponse,
  RoleSummaryResponse,
  RuleSet,
  Scope,
  UpdateRoleInput,
} from "@krew/contracts-access-control"

export type {
  Action,
  CreateRoleInput,
  DeleteRoleResponse,
  Resource,
  RolePolicies,
  RoleResponse,
  RoleSummaryResponse,
  RuleSet,
  Scope,
  UpdateRoleInput,
}

export type AnyAction = { [R in Resource]: Action<R> }[Resource]

export interface ChangedCell {
  roleId: string
  roleName: string
  resource: Resource
  action: AnyAction
  fromScopes: readonly Scope[]
  toScopes: readonly Scope[]
}

export interface RolesScreenProps {
  onCreatePress?: () => void
  onRolePress?: (role: RoleSummaryResponse) => void
  onRoleActionsPress?: (role: RoleSummaryResponse) => void
  onEditPress?: (role: RoleSummaryResponse) => void
  onDeletePress?: (role: RoleSummaryResponse) => void
}

export interface RoleDetailScreenProps {
  roleId: string
  onBackPress?: () => void
  onEditPress?: (role: RoleSummaryResponse) => void
  onDeletePress?: (role: RoleSummaryResponse) => void
}

export interface RoleCardProps {
  role: RoleSummaryResponse
  onPress: () => void
  onActionPress?: (role: RoleSummaryResponse) => void
  isDraft?: boolean
}

export interface CreateRoleSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: CreateRoleInput) => Promise<void> | void
  isSubmitting?: boolean
}

export interface EditRoleSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleSummaryResponse | null
  onSubmit: (id: string, input: UpdateRoleInput) => Promise<void> | void
  isSubmitting?: boolean
}

export interface DeleteRoleAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleSummaryResponse | null
  onConfirm: (id: string) => Promise<void> | void
  isDeleting?: boolean
}

export interface RoleActionSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleSummaryResponse | null
  onEditPress?: (role: RoleSummaryResponse) => void
  onDeletePress?: (role: RoleSummaryResponse) => void
}

export interface ReviewChangesSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  changedCells: readonly ChangedCell[]
  onConfirmApply: () => Promise<void> | void
  isApplying?: boolean
}

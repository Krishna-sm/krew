"use client"

import type {
  Action,
  CreateRoleInput,
  Resource,
  RoleSummaryResponse,
  RuleSet,
  UpdateRoleInput,
} from "@krew/contracts-access-control"
import { Skeleton } from "@krew/ui/components/skeleton"
import type { ChangedCell } from "../hooks"
import { CreateRoleModal } from "./create-role-modal"
import { DeleteRoleDialog } from "./delete-role-dialog"
import { EditRoleModal } from "./edit-role-modal"
import { ReviewChangesModal } from "./review-changes-modal"
import { RoleResourceTable } from "./role-resource-table"
import { RolesHeader } from "./roles-header"
import { RolesRail } from "./roles-rail"

export interface RolesViewProps {
  roles: readonly RoleSummaryResponse[]
  selectedRoleId: string
  selectedRole: RoleSummaryResponse | undefined
  onSelectRole: (roleId: string) => void
  getRoleRules: (roleId: string) => RuleSet
  onToggleAction: <R extends Resource>(
    roleId: string,
    resource: R,
    action: Action<R>,
    enabled: boolean
  ) => void
  changedCells: readonly ChangedCell[]
  dirtyRoleIds: ReadonlySet<string>
  isDirty: boolean
  isReviewModalOpen: boolean
  onOpenReviewModal: (open: boolean) => void
  onDiscard: () => void
  onApply: () => Promise<void> | void
  isApplying: boolean
  isLoading?: boolean
  canEditRoles: boolean
  isCreateModalOpen?: boolean
  onOpenCreateModal?: (open: boolean) => void
  onCreateRole?: (data: CreateRoleInput) => Promise<void> | void
  isEditModalOpen?: boolean
  onOpenEditModal?: (open: boolean) => void
  onEditRole?: (id: string, data: UpdateRoleInput) => Promise<void> | void
  isDeleteModalOpen?: boolean
  onOpenDeleteModal?: (open: boolean) => void
  onDeleteRole?: (id: string) => Promise<void> | void
  isSubmittingRole?: boolean
}

export function RolesView({
  roles,
  selectedRoleId,
  selectedRole,
  onSelectRole,
  getRoleRules,
  onToggleAction,
  changedCells,
  dirtyRoleIds,
  isDirty,
  isReviewModalOpen,
  onOpenReviewModal,
  onDiscard,
  onApply,
  isApplying,
  isLoading = false,
  canEditRoles,
  isCreateModalOpen = false,
  onOpenCreateModal,
  onCreateRole,
  isEditModalOpen = false,
  onOpenEditModal,
  onEditRole,
  isDeleteModalOpen = false,
  onOpenDeleteModal,
  onDeleteRole,
  isSubmittingRole = false,
}: RolesViewProps) {
  if (isLoading && roles.length === 0) {
    return (
      <div className="flex flex-1 flex-col p-6 gap-6">
        <Skeleton variant="rectangular" height={40} className="w-1/3" />
        <div className="flex flex-1 flex-col md:flex-row gap-6">
          <Skeleton variant="rectangular" className="h-64 w-full md:w-72" />
          <Skeleton variant="rectangular" className="h-96 flex-1" />
        </div>
      </div>
    )
  }

  const currentRules = selectedRole ? getRoleRules(selectedRole.id) : {}

  return (
    <div className="flex flex-1 flex-col min-h-0 bg-transparent">
      <RolesHeader
        isDirty={isDirty}
        changedCount={changedCells.length}
        isApplying={isApplying}
        onDiscard={onDiscard}
        onOpenReview={() => onOpenReviewModal(true)}
      />

      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        <RolesRail
          roles={roles}
          selectedRoleId={selectedRoleId}
          dirtyRoleIds={dirtyRoleIds}
          onSelectRole={onSelectRole}
          canCreateRole={canEditRoles}
          onCreateRole={
            onOpenCreateModal ? () => onOpenCreateModal(true) : undefined
          }
        />

        <RoleResourceTable
          role={selectedRole}
          rules={currentRules}
          canEditRoles={canEditRoles}
          onToggleAction={onToggleAction}
          onRenameRole={
            onOpenEditModal ? () => onOpenEditModal(true) : undefined
          }
          onDeleteRole={
            onOpenDeleteModal ? () => onOpenDeleteModal(true) : undefined
          }
        />
      </div>

      <ReviewChangesModal
        open={isReviewModalOpen}
        onOpenChange={onOpenReviewModal}
        changedCells={changedCells}
        isApplying={isApplying}
        onApply={onApply}
      />

      {onOpenCreateModal && onCreateRole && (
        <CreateRoleModal
          open={isCreateModalOpen}
          onOpenChange={onOpenCreateModal}
          onSubmit={onCreateRole}
          isSubmitting={isSubmittingRole}
        />
      )}

      {onOpenEditModal && onEditRole && (
        <EditRoleModal
          open={isEditModalOpen}
          onOpenChange={onOpenEditModal}
          role={selectedRole}
          onSubmit={onEditRole}
          isSubmitting={isSubmittingRole}
        />
      )}

      {onOpenDeleteModal && onDeleteRole && (
        <DeleteRoleDialog
          open={isDeleteModalOpen}
          onOpenChange={onOpenDeleteModal}
          role={selectedRole}
          onConfirm={onDeleteRole}
          isDeleting={isSubmittingRole}
        />
      )}
    </div>
  )
}

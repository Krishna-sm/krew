"use client"

import type {
  Action,
  Resource,
  RoleSummaryResponse,
  RuleSet,
} from "@krew/contracts-access-control"
import { Skeleton } from "@krew/ui/components/skeleton"
import type { ChangedCell } from "../hooks"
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
    <div className="flex flex-1 flex-col min-h-0 bg-bg">
      <RolesHeader
        isDirty={isDirty}
        changedCount={changedCells.length}
        isApplying={isApplying}
        onDiscard={onDiscard}
        onOpenReview={() => onOpenReviewModal(true)}
        onApply={onApply}
      />

      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        <RolesRail
          roles={roles}
          selectedRoleId={selectedRoleId}
          dirtyRoleIds={dirtyRoleIds}
          onSelectRole={onSelectRole}
        />

        <RoleResourceTable
          role={selectedRole}
          rules={currentRules}
          canEditRoles={canEditRoles}
          onToggleAction={onToggleAction}
        />
      </div>

      <ReviewChangesModal
        open={isReviewModalOpen}
        onOpenChange={onOpenReviewModal}
        changedCells={changedCells}
        isApplying={isApplying}
        onApply={onApply}
      />
    </div>
  )
}

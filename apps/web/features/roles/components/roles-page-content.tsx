"use client"

import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

import { useRolesFeature } from "../hooks"
import { RolesForbiddenNotice } from "./roles-forbidden-notice"
import { RolesView } from "./roles-view"

function RolesPageInner() {
  const feature = useRolesFeature()

  return (
    <HasPermission
      resource="roles"
      action="view"
      fallback={<RolesForbiddenNotice />}
    >
      <RolesView
        roles={feature.roles}
        selectedRoleId={feature.selectedRoleId}
        selectedRole={feature.selectedRole}
        onSelectRole={feature.setSelectedRoleId}
        getRoleRules={feature.getRoleRules}
        onToggleAction={feature.toggleAction}
        changedCells={feature.changedCells}
        dirtyRoleIds={feature.dirtyRoleIds}
        isDirty={feature.isDirty}
        isReviewModalOpen={feature.isReviewModalOpen}
        onOpenReviewModal={feature.setReviewModalOpen}
        onDiscard={feature.discardChanges}
        onApply={feature.applyChanges}
        isApplying={feature.isApplying}
        isLoading={feature.isLoading}
        canEditRoles={feature.canEditRoles}
        isCreateModalOpen={feature.isCreateModalOpen}
        onOpenCreateModal={feature.setCreateModalOpen}
        onCreateRole={feature.createRole}
        isEditModalOpen={feature.isEditModalOpen}
        onOpenEditModal={feature.setEditModalOpen}
        onEditRole={feature.editRole}
        isDeleteModalOpen={feature.isDeleteModalOpen}
        onOpenDeleteModal={feature.setDeleteModalOpen}
        onDeleteRole={feature.deleteRole}
        isSubmittingRole={feature.isSubmittingRole}
      />
    </HasPermission>
  )
}

export function RolesPageContent() {
  return (
    <LocalsProvider>
      <React.Suspense fallback={null}>
        <RolesPageInner />
      </React.Suspense>
    </LocalsProvider>
  )
}

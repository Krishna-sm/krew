"use client"

import {
  ACTIONS,
  RESOURCES,
  scopesOf,
  type Action,
  type CreateRoleInput,
  type Resource,
  type RoleSummaryResponse,
  type RuleSet,
  type Scope,
  type UpdateRoleInput,
} from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui/components/toast"
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import * as React from "react"

import { usePermissions } from "@/lib/access-control"

import {
  createRoleApi,
  rolePoliciesQuery,
  rolePoliciesQueryKey,
  rolesQuery,
  rolesQueryKey,
} from "../api"

export type AnyAction = { [R in Resource]: Action<R> }[Resource]

export interface ChangedCell {
  roleId: string
  roleName: string
  resource: Resource
  action: AnyAction
  fromScopes: readonly Scope[]
  toScopes: readonly Scope[]
}

export function useRolesFeature(api = createRoleApi()) {
  const { t } = useT()
  const queryClient = useQueryClient()
  const { hasPermission, isLoading: isPermissionsLoading } = usePermissions()
  const canEditRoles = hasPermission("roles", "edit")

  const {
    data: roles = [],
    isLoading: isRolesLoading,
    error: rolesError,
  } = useQuery(rolesQuery(api))

  const [userSelectedRoleId, setUserSelectedRoleId] = React.useState<
    string | null
  >(null)

  const selectedRoleId = React.useMemo(() => {
    if (userSelectedRoleId && roles.some((r) => r.id === userSelectedRoleId)) {
      return userSelectedRoleId
    }
    const defaultRole = roles.find((r) => !r.locked) ?? roles[0]
    return defaultRole?.id ?? ""
  }, [roles, userSelectedRoleId])

  const setSelectedRoleId = React.useCallback((id: string) => {
    setUserSelectedRoleId(id)
  }, [])

  const policyQueries = useQueries({
    queries: roles.map((role) => rolePoliciesQuery(role.id, api)),
  })

  const isPoliciesLoading = policyQueries.some((q) => q.isLoading)

  const serverPolicies = React.useMemo<Record<string, RuleSet>>(() => {
    const map: Record<string, RuleSet> = {}
    roles.forEach((role, idx) => {
      const data = policyQueries[idx]?.data
      if (data?.rules) {
        map[role.id] = data.rules
      }
    })
    return map
  }, [roles, policyQueries])

  const [drafts, setDrafts] = React.useState<Record<string, RuleSet>>({})
  const [isReviewModalOpen, setReviewModalOpen] = React.useState(false)
  const [isCreateModalOpen, setCreateModalOpen] = React.useState(false)
  const [isEditModalOpen, setEditModalOpen] = React.useState(false)
  const [isDeleteModalOpen, setDeleteModalOpen] = React.useState(false)
  const [isSubmittingRole, setIsSubmittingRole] = React.useState(false)
  const [isApplying, setIsApplying] = React.useState(false)

  const selectedRole = React.useMemo<RoleSummaryResponse | undefined>(() => {
    return roles.find((r) => r.id === selectedRoleId)
  }, [roles, selectedRoleId])

  const getRoleRules = React.useCallback(
    (roleId: string): RuleSet => {
      return drafts[roleId] ?? serverPolicies[roleId] ?? {}
    },
    [drafts, serverPolicies]
  )

  const changedCells = React.useMemo<ChangedCell[]>(() => {
    const diffs: ChangedCell[] = []

    for (const [roleId, draftRules] of Object.entries(drafts)) {
      const role = roles.find((r) => r.id === roleId)
      const baseRules = serverPolicies[roleId] ?? {}

      for (const resource of RESOURCES) {
        for (const action of ACTIONS[resource]) {
          const fromScopes = scopesOf(baseRules, resource, action as never)
          const toScopes = scopesOf(draftRules, resource, action as never)

          const fromHasAll = fromScopes.includes("all")
          const toHasAll = toScopes.includes("all")

          if (fromHasAll !== toHasAll) {
            diffs.push({
              roleId,
              roleName: role?.name ?? roleId,
              resource,
              action: action as AnyAction,
              fromScopes,
              toScopes,
            })
          }
        }
      }
    }

    return diffs
  }, [drafts, roles, serverPolicies])

  const dirtyRoleIds = React.useMemo(() => {
    return new Set(changedCells.map((c) => c.roleId))
  }, [changedCells])

  const isDirty = changedCells.length > 0

  const toggleAction = React.useCallback(
    <R extends Resource>(
      roleId: string,
      resource: R,
      action: Action<R>,
      enabled: boolean
    ) => {
      const targetRole = roles.find((r) => r.id === roleId)
      if (!targetRole || targetRole.locked || !canEditRoles) {
        return
      }

      setDrafts((prev) => {
        const currentRules: RuleSet =
          prev[roleId] ?? serverPolicies[roleId] ?? {}
        const currentResourceRules = (currentRules[resource] ?? {}) as Record<
          string,
          readonly Scope[] | undefined
        >

        const nextResourceRules = { ...currentResourceRules }
        if (enabled) {
          nextResourceRules[action] = ["all"]
        } else {
          delete nextResourceRules[action]
        }

        const nextRoleRules: RuleSet = {
          ...currentRules,
          [resource]: nextResourceRules,
        }

        return {
          ...prev,
          [roleId]: nextRoleRules,
        }
      })
    },
    [roles, canEditRoles, serverPolicies]
  )

  const discardChanges = React.useCallback(() => {
    setDrafts({})
    setReviewModalOpen(false)
  }, [])

  const applyChanges = React.useCallback(async () => {
    if (!canEditRoles || dirtyRoleIds.size === 0 || isApplying) {
      return
    }

    setIsApplying(true)
    try {
      const promises = Array.from(dirtyRoleIds).map(async (roleId) => {
        const rules = drafts[roleId] ?? {}
        return api.updateRolePolicies(roleId, rules)
      })

      await Promise.all(promises)

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rolesQueryKey }),
        ...Array.from(dirtyRoleIds).map((roleId) =>
          queryClient.invalidateQueries({
            queryKey: rolePoliciesQueryKey(roleId),
          })
        ),
        queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY }),
      ])

      setDrafts({})
      setReviewModalOpen(false)
      toast.success(t("role.notifications.success"))
    } catch (error) {
      if (isAbortError(error)) return
      toast.error(t("role.notifications.error"))
    } finally {
      setIsApplying(false)
    }
  }, [canEditRoles, dirtyRoleIds, isApplying, drafts, api, queryClient, t])

  const createRole = React.useCallback(
    async (data: CreateRoleInput) => {
      setIsSubmittingRole(true)
      try {
        const created = await api.createRole(data)
        await queryClient.invalidateQueries({ queryKey: rolesQueryKey })
        setUserSelectedRoleId(created.id)
        toast.success(t("role.notifications.created", { name: created.name }))
        setCreateModalOpen(false)
      } finally {
        setIsSubmittingRole(false)
      }
    },
    [api, queryClient, t]
  )

  const editRole = React.useCallback(
    async (id: string, data: UpdateRoleInput) => {
      setIsSubmittingRole(true)
      try {
        await api.updateRole(id, data)
        await queryClient.invalidateQueries({ queryKey: rolesQueryKey })
        toast.success(t("role.notifications.updated"))
        setEditModalOpen(false)
      } finally {
        setIsSubmittingRole(false)
      }
    },
    [api, queryClient, t]
  )

  const deleteRole = React.useCallback(
    async (id: string) => {
      setIsSubmittingRole(true)
      try {
        await api.deleteRole(id)
        await queryClient.invalidateQueries({ queryKey: rolesQueryKey })
        setDrafts((prev) => {
          if (!prev[id]) return prev
          const next = { ...prev }
          delete next[id]
          return next
        })
        setUserSelectedRoleId((prev) => (prev === id ? null : prev))
        toast.success(t("role.notifications.deleted"))
        setDeleteModalOpen(false)
      } finally {
        setIsSubmittingRole(false)
      }
    },
    [api, queryClient, t]
  )

  return {
    roles,
    selectedRoleId,
    selectedRole,
    setSelectedRoleId,
    getRoleRules,
    toggleAction,
    changedCells,
    dirtyRoleIds,
    isDirty,
    isReviewModalOpen,
    setReviewModalOpen,
    isCreateModalOpen,
    setCreateModalOpen,
    isEditModalOpen,
    setEditModalOpen,
    isDeleteModalOpen,
    setDeleteModalOpen,
    createRole,
    editRole,
    deleteRole,
    isSubmittingRole,
    discardChanges,
    applyChanges,
    isApplying,
    isLoading: isRolesLoading || isPoliciesLoading || isPermissionsLoading,
    error: rolesError,
    canEditRoles,
  }
}

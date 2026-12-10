import {
  ACTIONS,
  RESOURCES,
  scopesOf,
  type Action,
  type Resource,
  type RuleSet,
  type Scope,
} from "@krew/contracts-access-control"
import { getErrorMessage, isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui-native/components/toast"
import { router } from "expo-router"
import * as React from "react"

import { usePermissions } from "@/lib/access-control"

import {
  useDeleteRoleMutation,
  useRolePoliciesQuery,
  useRolesQuery,
  useUpdateRoleMutation,
  useUpdateRolePoliciesMutation,
} from "../api/role-queries"
import type {
  AnyAction,
  ChangedCell,
  RoleDetailScreenProps,
  UpdateRoleInput,
} from "../types"

export function useRoleDetail({
  roleId,
  onBackPress,
  onEditPress,
  onDeletePress,
}: RoleDetailScreenProps) {
  const { t } = useT()
  const { hasPermission, isLoading: isPermissionsLoading } = usePermissions()
  const canEditRoles = hasPermission("roles", "edit")

  const {
    data: roles = [],
    isLoading: isRolesLoading,
    error: rolesError,
  } = useRolesQuery()

  const role = React.useMemo(
    () => roles.find((r) => r.id === roleId),
    [roles, roleId]
  )

  const {
    data: policiesData,
    isLoading: isPoliciesLoading,
    isFetching: isPoliciesFetching,
    error: policiesError,
    refetch: refetchPolicies,
  } = useRolePoliciesQuery(roleId, undefined, Boolean(roleId))

  const serverRules = React.useMemo<RuleSet>(
    () => policiesData?.rules ?? {},
    [policiesData]
  )

  const [draftRules, setDraftRules] = React.useState<RuleSet | null>(null)
  const [reviewOpen, setReviewOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [deleteAlertOpen, setDeleteAlertOpen] = React.useState(false)

  const updateRoleMutation = useUpdateRoleMutation()
  const deleteRoleMutation = useDeleteRoleMutation()
  const updatePoliciesMutation = useUpdateRolePoliciesMutation()

  const currentRules = React.useMemo<RuleSet>(
    () => draftRules ?? serverRules,
    [draftRules, serverRules]
  )

  const changedCells = React.useMemo<ChangedCell[]>(() => {
    if (!draftRules) return []
    const diffs: ChangedCell[] = []

    for (const resource of RESOURCES) {
      for (const action of ACTIONS[resource]) {
        const fromScopes = scopesOf(serverRules, resource, action as never)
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

    return diffs
  }, [draftRules, serverRules, roleId, role?.name])

  const isDirty = changedCells.length > 0

  const toggleAction = React.useCallback(
    <R extends Resource>(resource: R, action: Action<R>, enabled: boolean) => {
      if (!role || role.locked || !canEditRoles) return

      setDraftRules((prev) => {
        const base = prev ?? serverRules
        const resourceRules = (base[resource] ?? {}) as Record<
          string,
          readonly Scope[] | undefined
        >

        const nextResourceRules = { ...resourceRules }
        if (enabled) {
          nextResourceRules[action] = ["all"]
        } else {
          delete nextResourceRules[action]
        }

        return {
          ...base,
          [resource]: nextResourceRules,
        }
      })
    },
    [role, canEditRoles, serverRules]
  )

  const discardChanges = React.useCallback(() => {
    setDraftRules(null)
    setReviewOpen(false)
  }, [])

  const applyChanges = React.useCallback(async () => {
    if (!role || role.locked || !canEditRoles || !draftRules || !isDirty) return

    try {
      await updatePoliciesMutation.mutateAsync({
        id: roleId,
        rules: draftRules,
      })
      setDraftRules(null)
      setReviewOpen(false)
      toast.success(t("role.notifications.success"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        toast.error(getErrorMessage(err, t("role.notifications.error")), {
          position: "top",
        })
      }
      throw err
    }
  }, [
    role,
    canEditRoles,
    draftRules,
    isDirty,
    updatePoliciesMutation,
    roleId,
    t,
  ])

  const handleEditRole = React.useCallback(
    async (id: string, input: UpdateRoleInput) => {
      try {
        await updateRoleMutation.mutateAsync({ id, input })
        setEditOpen(false)
        toast.success(t("role.notifications.updated"))
      } catch (err: unknown) {
        if (!isAbortError(err)) {
          toast.error(
            getErrorMessage(err, t("role.editModal.errors.nameRequired")),
            {
              position: "top",
            }
          )
        }
        throw err
      }
    },
    [updateRoleMutation, t]
  )

  const handleDeleteRole = React.useCallback(
    async (id: string) => {
      try {
        await deleteRoleMutation.mutateAsync(id)
        setDeleteAlertOpen(false)
        toast.success(t("role.notifications.deleted"))
        if (onBackPress) {
          onBackPress()
        } else {
          router.replace("/(main)/roles")
        }
      } catch (err: unknown) {
        if (!isAbortError(err)) {
          toast.error(getErrorMessage(err, t("role.notifications.error")), {
            position: "top",
          })
        }
        throw err
      }
    },
    [deleteRoleMutation, onBackPress, t]
  )

  const handleBackPress = React.useCallback(() => {
    if (onBackPress) {
      onBackPress()
    } else {
      router.back()
    }
  }, [onBackPress])

  const handleEditPress = React.useCallback(() => {
    if (onEditPress && role) {
      onEditPress(role)
    } else {
      setEditOpen(true)
    }
  }, [onEditPress, role])

  const handleDeletePress = React.useCallback(() => {
    if (onDeletePress && role) {
      onDeletePress(role)
    } else {
      setDeleteAlertOpen(true)
    }
  }, [onDeletePress, role])

  return {
    role,
    isLoading: isRolesLoading || isPoliciesLoading || isPermissionsLoading,
    isFetching: isPoliciesFetching,
    error: rolesError || policiesError,
    refetch: refetchPolicies,
    currentRules,
    changedCells,
    isDirty,
    canEditRoles,
    reviewOpen,
    setReviewOpen,
    editOpen,
    setEditOpen,
    deleteAlertOpen,
    setDeleteAlertOpen,
    toggleAction,
    discardChanges,
    applyChanges,
    handleEditRole,
    handleDeleteRole,
    handleBackPress,
    handleEditPress,
    handleDeletePress,
    isApplying: updatePoliciesMutation.isPending,
    isSubmitting: updateRoleMutation.isPending || deleteRoleMutation.isPending,
  }
}

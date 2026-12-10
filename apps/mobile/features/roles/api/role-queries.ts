import type {
  CreateRoleInput,
  RuleSet,
  UpdateRoleInput,
} from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { roleApi, type RoleApi } from "./role-api"

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
  detail: (id: string) => [...roleKeys.all, "detail", id] as const,
  policies: (id: string) => [...roleKeys.all, "policies", id] as const,
}

export function rolesQuery(api: RoleApi = roleApi) {
  return queryOptions({
    queryKey: roleKeys.lists(),
    queryFn: ({ signal }) => api.listRoles({ signal }),
  })
}

export function rolePoliciesQuery(
  id: string,
  api: RoleApi = roleApi,
  enabled = true
) {
  return queryOptions({
    queryKey: roleKeys.policies(id),
    queryFn: ({ signal }) => api.getRolePolicies(id, { signal }),
    enabled: Boolean(id) && enabled,
  })
}

export function useRolesQuery(api: RoleApi = roleApi) {
  return useQuery(rolesQuery(api))
}

export function useRolePoliciesQuery(
  id: string,
  api: RoleApi = roleApi,
  enabled = true
) {
  return useQuery(rolePoliciesQuery(id, api, enabled))
}

export function useCreateRoleMutation(api: RoleApi = roleApi) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateRoleInput) => api.createRole(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() })
    },
  })
}

export function useUpdateRoleMutation(api: RoleApi = roleApi) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateRoleInput }) =>
      api.updateRole(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() })
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(variables.id) })
    },
  })
}

export function useDeleteRoleMutation(api: RoleApi = roleApi) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() })
    },
  })
}

export function useUpdateRolePoliciesMutation(api: RoleApi = roleApi) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, rules }: { id: string; rules: RuleSet }) =>
      api.updateRolePolicies(id, rules),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: roleKeys.policies(variables.id),
      })
      queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY })
    },
  })
}

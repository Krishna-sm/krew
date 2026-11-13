import { queryOptions } from "@tanstack/react-query"

import { createRoleApi, type RoleApi } from "./role-api"

export const rolesQueryKey = ["roles"] as const

export const rolePoliciesQueryKey = (id: string) =>
  ["roles", id, "policies"] as const

export function rolesQuery(api: RoleApi = createRoleApi()) {
  return queryOptions({
    queryKey: rolesQueryKey,
    queryFn: () => api.listRoles(),
  })
}

export function rolePoliciesQuery(
  id: string,
  api: RoleApi = createRoleApi(),
  options?: { enabled?: boolean }
) {
  return queryOptions({
    queryKey: rolePoliciesQueryKey(id),
    queryFn: () => api.getRolePolicies(id),
    enabled: options?.enabled ?? Boolean(id),
  })
}

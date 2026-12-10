import { queryOptions } from "@tanstack/react-query"

import { roleApi, type RoleApi } from "./role-api"

export const rolesQueryKey = ["roles"] as const

export const rolePoliciesQueryKey = (id: string) =>
  ["roles", id, "policies"] as const

export function rolesQuery(api: RoleApi = roleApi) {
  return queryOptions({
    queryKey: rolesQueryKey,
    queryFn: ({ signal }) => api.listRoles({ signal }),
  })
}

export function rolePoliciesQuery(
  id: string,
  api: RoleApi = roleApi,
  options?: { enabled?: boolean }
) {
  return queryOptions({
    queryKey: rolePoliciesQueryKey(id),
    queryFn: ({ signal }) => api.getRolePolicies(id, { signal }),
    enabled: options?.enabled ?? Boolean(id),
  })
}

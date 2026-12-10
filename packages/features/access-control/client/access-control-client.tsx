import {
  type Action,
  type MeResponse,
  type Resource,
  type RuleSet,
  scopesOf,
} from "@krew/contracts-access-control"
import { queryOptions, useQuery } from "@tanstack/react-query"
import * as React from "react"

export const ME_QUERY_KEY = ["auth", "me"] as const

export interface AccessControlClientOptions {
  fetchMe: (options?: { signal?: AbortSignal }) => Promise<MeResponse>
}

export type AccessControlUser = Omit<MeResponse, "rules">

export interface UsePermissionsResult {
  user: AccessControlUser | undefined
  rules: RuleSet | undefined
  hasPermission: <R extends Resource>(resource: R, action: Action<R>) => boolean
  isLoading: boolean
  isFetching: boolean
  isRefetching: boolean
  refetch: () => Promise<unknown>
  error: Error | null
}

export interface HasPermissionProps<R extends Resource> {
  resource: R
  action: Action<R>
  fallback: React.ReactNode
  loading?: React.ReactNode
  children: React.ReactNode
}

export interface AccessControlClient {
  usePermissions: () => UsePermissionsResult
  HasPermission: <R extends Resource>(
    props: HasPermissionProps<R>
  ) => React.ReactNode
  meQuery: ReturnType<
    typeof queryOptions<MeResponse, Error, MeResponse, typeof ME_QUERY_KEY>
  >
}

export function createAccessControlClient(
  options: AccessControlClientOptions
): AccessControlClient {
  const meQuery = queryOptions({
    queryKey: ME_QUERY_KEY,
    queryFn: ({ signal }) => options.fetchMe({ signal }),
  })

  function usePermissions(): UsePermissionsResult {
    const { data, isLoading, isFetching, isRefetching, refetch, error } =
      useQuery(meQuery)

    const hasPermission = React.useCallback(
      <R extends Resource>(resource: R, action: Action<R>): boolean => {
        if (!data?.rules) {
          return false
        }
        return scopesOf(data.rules, resource, action).length > 0
      },
      [data]
    )

    const user = React.useMemo<AccessControlUser | undefined>(() => {
      if (!data) return undefined
      const { rules: _, ...profile } = data
      return profile
    }, [data])

    return {
      user,
      rules: data?.rules,
      hasPermission,
      isLoading,
      isFetching,
      isRefetching,
      refetch,
      error: (error as Error | null) ?? null,
    }
  }

  function HasPermission<R extends Resource>({
    resource,
    action,
    fallback,
    loading = null,
    children,
  }: HasPermissionProps<R>): React.ReactNode {
    const { isLoading, hasPermission } = usePermissions()

    if (isLoading) {
      return loading ?? null
    }

    if (hasPermission(resource, action)) {
      return children
    }

    return fallback
  }

  return {
    usePermissions,
    HasPermission,
    meQuery,
  }
}

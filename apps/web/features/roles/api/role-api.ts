import type {
  CreateRoleInput,
  DeleteRoleResponse,
  RolePolicies,
  RoleResponse,
  RoleSummaryResponse,
  RuleSet,
  UpdateRoleInput,
} from "@krew/contracts-access-control"

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api"

export function createRoleApi(client: ApiClient = apiClient) {
  return {
    async listRoles(
      options?: ApiRequestOptions
    ): Promise<RoleSummaryResponse[]> {
      return apiResponse<RoleSummaryResponse[]>(
        options?.signal
          ? client.api.roles.$get(undefined, {
              init: { signal: options.signal },
            })
          : client.api.roles.$get(),
        "fetch roles"
      )
    },

    async createRole(
      input: CreateRoleInput,
      options?: ApiRequestOptions
    ): Promise<RoleResponse> {
      return apiResponse<RoleResponse>(
        client.api.roles.$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "create role"
      )
    },

    async updateRole(
      id: string,
      input: UpdateRoleInput,
      options?: ApiRequestOptions
    ): Promise<RoleResponse> {
      return apiResponse<RoleResponse>(
        client.api.roles[":id"].$patch(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "update role"
      )
    },

    async deleteRole(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DeleteRoleResponse> {
      return apiResponse<DeleteRoleResponse>(
        client.api.roles[":id"].$delete(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "delete role"
      )
    },

    async getRolePolicies(
      id: string,
      options?: ApiRequestOptions
    ): Promise<RolePolicies> {
      return apiResponse<RolePolicies>(
        client.api.roles[":id"].policies.$get(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "fetch role policies"
      )
    },

    async updateRolePolicies(
      id: string,
      rules: RuleSet,
      options?: ApiRequestOptions
    ): Promise<RolePolicies> {
      return apiResponse<RolePolicies>(
        client.api.roles[":id"].policies.$put(
          {
            param: { id },
            json: { rules },
          },
          ...rpcInitOptions(options)
        ),
        "update role policies"
      )
    },
  }
}

export type RoleApi = ReturnType<typeof createRoleApi>
export const roleApi = createRoleApi()

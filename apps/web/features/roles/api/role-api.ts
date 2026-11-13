import type {
  CreateRoleInput,
  DeleteRoleResponse,
  RolePolicies,
  RoleResponse,
  RoleSummaryResponse,
  RuleSet,
  UpdateRoleInput,
} from "@krew/contracts-access-control"

import { apiClient, apiResponse, type ApiClient } from "@/lib/api"

export function createRoleApi(client: ApiClient = apiClient) {
  return {
    async listRoles(): Promise<RoleSummaryResponse[]> {
      return apiResponse<RoleSummaryResponse[]>(
        client.api.roles.$get(),
        "fetch roles"
      )
    },

    async createRole(input: CreateRoleInput): Promise<RoleResponse> {
      return apiResponse<RoleResponse>(
        client.api.roles.$post({
          json: input,
        }),
        "create role"
      )
    },

    async updateRole(
      id: string,
      input: UpdateRoleInput
    ): Promise<RoleResponse> {
      return apiResponse<RoleResponse>(
        client.api.roles[":id"].$patch({
          param: { id },
          json: input,
        }),
        "update role"
      )
    },

    async deleteRole(id: string): Promise<DeleteRoleResponse> {
      return apiResponse<DeleteRoleResponse>(
        client.api.roles[":id"].$delete({
          param: { id },
        }),
        "delete role"
      )
    },

    async getRolePolicies(id: string): Promise<RolePolicies> {
      return apiResponse<RolePolicies>(
        client.api.roles[":id"].policies.$get({
          param: { id },
        }),
        "fetch role policies"
      )
    },

    async updateRolePolicies(
      id: string,
      rules: RuleSet
    ): Promise<RolePolicies> {
      return apiResponse<RolePolicies>(
        client.api.roles[":id"].policies.$put({
          param: { id },
          json: { rules },
        }),
        "update role policies"
      )
    },
  }
}

export type RoleApi = ReturnType<typeof createRoleApi>
export const roleApi = createRoleApi()

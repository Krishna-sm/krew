import { apiClient, apiResponse, type ApiClient } from "@/lib/api"
import type {
  RolePolicies,
  RoleSummaryResponse,
  RuleSet,
} from "@krew/contracts-access-control"

export function createRoleApi(client: ApiClient = apiClient) {
  return {
    async listRoles(): Promise<RoleSummaryResponse[]> {
      return apiResponse<RoleSummaryResponse[]>(
        client.api.roles.$get(),
        "fetch roles"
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

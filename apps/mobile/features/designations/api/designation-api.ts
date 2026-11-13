import type {
  ArchiveDesignationInput,
  ArchiveDesignationResponse,
  BulkTransferMembersInput,
  CreateDesignationInput,
  DesignationResponse,
  DesignationSummaryResponse,
  ListDesignationsQuery,
  TransferMembersResponse,
  UnarchiveDesignationResponse,
  UpdateDesignationInput,
} from "@krew/contracts-designation"

import { apiClient, apiResponse, type ApiClient } from "@/lib/api-client"

export function createDesignationApi(client: ApiClient = apiClient) {
  return {
    async listDesignations(
      query?: Partial<ListDesignationsQuery>
    ): Promise<DesignationSummaryResponse[]> {
      return apiResponse<DesignationSummaryResponse[]>(
        client.api.designations.$get({
          query: {
            search: query?.search || undefined,
            status: query?.status,
            includeArchived:
              query?.includeArchived !== undefined
                ? String(query.includeArchived)
                : undefined,
            departmentId: query?.departmentId,
          },
        }),
        "fetch designations"
      )
    },

    async getDesignation(id: string): Promise<DesignationResponse> {
      return apiResponse<DesignationResponse>(
        client.api.designations[":id"].$get({
          param: { id },
        }),
        "fetch designation"
      )
    },

    async addDesignation(
      input: CreateDesignationInput
    ): Promise<DesignationSummaryResponse> {
      return apiResponse<DesignationSummaryResponse>(
        client.api.designations.$post({
          json: input,
        }),
        "create designation"
      )
    },

    async updateDesignation(
      id: string,
      input: UpdateDesignationInput
    ): Promise<DesignationSummaryResponse> {
      return apiResponse<DesignationSummaryResponse>(
        client.api.designations[":id"].$patch({
          param: { id },
          json: input,
        }),
        "update designation"
      )
    },

    async archiveDesignation(
      id: string,
      input: ArchiveDesignationInput
    ): Promise<ArchiveDesignationResponse> {
      return apiResponse<ArchiveDesignationResponse>(
        client.api.designations[":id"].archive.$post({
          param: { id },
          json: input,
        }),
        "archive designation"
      )
    },

    async unarchiveDesignation(
      id: string
    ): Promise<UnarchiveDesignationResponse> {
      return apiResponse<UnarchiveDesignationResponse>(
        client.api.designations[":id"].unarchive.$post({
          param: { id },
        }),
        "restore designation"
      )
    },

    async deleteDesignation(id: string): Promise<DesignationResponse> {
      return apiResponse<DesignationResponse>(
        client.api.designations[":id"].$delete({
          param: { id },
        }),
        "delete designation"
      )
    },

    async transferMembers(
      input: BulkTransferMembersInput
    ): Promise<TransferMembersResponse> {
      return apiResponse<TransferMembersResponse>(
        client.api.designations.transfer.$post({
          json: input,
        }),
        "transfer members"
      )
    },
  }
}

export type DesignationApi = ReturnType<typeof createDesignationApi>

export const designationApi = createDesignationApi()

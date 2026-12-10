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
import * as React from "react"

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api"

export function createDesignationApi(client: ApiClient = apiClient) {
  return {
    async listDesignations(
      query?: Partial<ListDesignationsQuery>,
      options?: ApiRequestOptions
    ): Promise<DesignationSummaryResponse[]> {
      return apiResponse<DesignationSummaryResponse[]>(
        client.api.designations.$get(
          {
            query: {
              search: query?.search || undefined,
              status: query?.status,
              includeArchived:
                query?.includeArchived !== undefined
                  ? String(query.includeArchived)
                  : undefined,
              departmentId: query?.departmentId,
            },
          },
          ...rpcInitOptions(options)
        ),
        "fetch designations"
      )
    },

    async getDesignation(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DesignationResponse> {
      return apiResponse<DesignationResponse>(
        client.api.designations[":id"].$get(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "fetch designation"
      )
    },

    async addDesignation(
      input: CreateDesignationInput,
      options?: ApiRequestOptions
    ): Promise<DesignationResponse> {
      return apiResponse<DesignationResponse>(
        client.api.designations.$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "create designation"
      )
    },

    async updateDesignation(
      id: string,
      input: UpdateDesignationInput,
      options?: ApiRequestOptions
    ): Promise<DesignationResponse> {
      return apiResponse<DesignationResponse>(
        client.api.designations[":id"].$patch(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "update designation"
      )
    },

    async archiveDesignation(
      id: string,
      input: ArchiveDesignationInput,
      options?: ApiRequestOptions
    ): Promise<ArchiveDesignationResponse> {
      return apiResponse<ArchiveDesignationResponse>(
        client.api.designations[":id"].archive.$post(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "archive designation"
      )
    },

    async unarchiveDesignation(
      id: string,
      options?: ApiRequestOptions
    ): Promise<UnarchiveDesignationResponse> {
      return apiResponse<UnarchiveDesignationResponse>(
        client.api.designations[":id"].unarchive.$post(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "restore designation"
      )
    },

    async transferMembers(
      input: BulkTransferMembersInput,
      options?: ApiRequestOptions
    ): Promise<TransferMembersResponse> {
      return apiResponse<TransferMembersResponse>(
        client.api.designations.transfer.$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "transfer members"
      )
    },

    async deleteDesignation(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DesignationResponse> {
      return apiResponse<DesignationResponse>(
        client.api.designations[":id"].$delete(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "delete designation"
      )
    },
  }
}

export type DesignationApi = ReturnType<typeof createDesignationApi>

export function useDesignationApi(
  client: ApiClient = apiClient
): DesignationApi {
  return React.useMemo(() => createDesignationApi(client), [client])
}

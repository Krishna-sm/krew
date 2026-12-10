import type {
  AppPlatform,
  LatestReleaseResponse,
} from "@krew/contracts-app-release"

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api-client"

export function createAppReleaseApi(client: ApiClient = apiClient) {
  return {
    latestRelease(
      platform: AppPlatform,
      options?: ApiRequestOptions
    ): Promise<LatestReleaseResponse> {
      return apiResponse<LatestReleaseResponse>(
        client.api["app-releases"].latest.$get(
          { query: { platform } },
          ...rpcInitOptions(options)
        ),
        "fetch the latest app release"
      )
    },
  }
}

export const appReleaseApi = createAppReleaseApi()

import type {
  AppPlatform,
  LatestReleaseResponse,
} from "@krew/contracts-app-release"

import { apiClient, apiResponse, type ApiClient } from "@/lib/api-client"

export function createAppReleaseApi(client: ApiClient = apiClient) {
  return {
    latestRelease(platform: AppPlatform): Promise<LatestReleaseResponse> {
      return apiResponse<LatestReleaseResponse>(
        client.api["app-releases"].latest.$get({ query: { platform } }),
        "fetch the latest app release"
      )
    },
  }
}

export const appReleaseApi = createAppReleaseApi()

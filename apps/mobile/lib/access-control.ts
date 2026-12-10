import type { MeResponse } from "@krew/contracts-access-control"
import { createAccessControlClient } from "@krew/feature-access-control/client"

import { apiClient, apiResponse } from "./api-client"

export const { usePermissions, HasPermission, meQuery } =
  createAccessControlClient({
    fetchMe: async (options) =>
      apiResponse<MeResponse>(
        options?.signal
          ? apiClient.api.me.$get(undefined, {
              init: { signal: options.signal },
            })
          : apiClient.api.me.$get(),
        "fetch current user"
      ),
  })

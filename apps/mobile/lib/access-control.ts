import {
  createAccessControlClient,
  ME_QUERY_KEY,
} from "@krew/feature-access-control/client"
import { apiClient } from "./api-client"

export const { usePermissions, HasPermission, meQuery } =
  createAccessControlClient({
    fetchMe: async () => {
      const res = await apiClient.api.me.$get()
      if (!res.ok) {
        throw new Error("Failed to fetch /me")
      }
      return res.json()
    },
  })

export { ME_QUERY_KEY }

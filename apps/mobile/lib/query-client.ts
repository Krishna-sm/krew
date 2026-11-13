import AsyncStorage from "@react-native-async-storage/async-storage"
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister"
import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query"
import { nativeApplicationVersion } from "expo-application"
import Constants from "expo-constants"
import { AppState, type AppStateStatus, Platform } from "react-native"

import {
  getIsOnline,
  subscribeNetworkState,
} from "../features/network/network-state"

export const QUERY_CACHE_KEY = "KREW_QUERY_OFFLINE_CACHE"

export const QUERY_CACHE_BUSTER =
  nativeApplicationVersion ?? Constants.expoConfig?.version ?? "1.0.0"

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 60 * 1000,
        gcTime: 1000 * 60 * 60 * 24, // 24 hours to survive restarts
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
      },
      mutations: {
        networkMode: "always",
      },
    },
  })
}

export const queryClient = createQueryClient()

export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: QUERY_CACHE_KEY,
})

let listenersConfigured = false

export function setupQueryClientListeners(): () => void {
  if (listenersConfigured) {
    return () => {}
  }
  listenersConfigured = true

  onlineManager.setEventListener((setOnline) => {
    setOnline(getIsOnline())
    return subscribeNetworkState(() => {
      setOnline(getIsOnline())
    })
  })

  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener(
      "change",
      (status: AppStateStatus) => {
        if (Platform.OS !== "web") {
          handleFocus(status === "active")
        }
      }
    )
    return () => {
      subscription.remove()
    }
  })

  return () => {
    listenersConfigured = false
  }
}

export function _resetListenersConfiguredForTesting(): void {
  listenersConfigured = false
}

export async function clearQueryCache(
  client: QueryClient = queryClient
): Promise<void> {
  try {
    await asyncStoragePersister.removeClient()
  } catch {
    // Ignore storage removal errors
  }
  client.clear()
}

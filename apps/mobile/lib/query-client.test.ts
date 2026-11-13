import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query"
import { AppState } from "react-native"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { setMockIsOnline } from "../features/network/network-state"
import {
  _resetListenersConfiguredForTesting,
  asyncStoragePersister,
  clearQueryCache,
  createQueryClient,
  QUERY_CACHE_BUSTER,
  QUERY_CACHE_KEY,
  queryClient,
  setupQueryClientListeners,
} from "./query-client"

describe("query-client", () => {
  beforeEach(() => {
    _resetListenersConfiguredForTesting()
    setMockIsOnline(null)
    if (
      typeof (AppState as unknown as { _reset?: () => void })._reset ===
      "function"
    ) {
      ;(AppState as unknown as { _reset: () => void })._reset()
    }
  })

  afterEach(() => {
    _resetListenersConfiguredForTesting()
    setMockIsOnline(null)
  })

  it("configures queryClient defaultOptions with 24h gcTime and networkMode: always for mutations", () => {
    expect(queryClient).toBeInstanceOf(QueryClient)
    const client = createQueryClient()
    const defaultQueries = client.getDefaultOptions().queries
    const defaultMutations = client.getDefaultOptions().mutations

    expect(defaultQueries?.retry).toBe(1)
    expect(defaultQueries?.staleTime).toBe(60 * 1000)
    expect(defaultQueries?.gcTime).toBe(1000 * 60 * 60 * 24)
    expect(defaultQueries?.refetchOnReconnect).toBe(true)
    expect(defaultQueries?.refetchOnWindowFocus).toBe(true)
    expect(defaultMutations?.networkMode).toBe("always")
  })

  it("exports cache key and cache buster", () => {
    expect(QUERY_CACHE_KEY).toBe("KREW_QUERY_OFFLINE_CACHE")
    expect(typeof QUERY_CACHE_BUSTER).toBe("string")
    expect(QUERY_CACHE_BUSTER.length).toBeGreaterThan(0)
  })

  it("connects onlineManager to network state changes via setupQueryClientListeners", () => {
    const cleanup = setupQueryClientListeners()

    setMockIsOnline(false)
    expect(onlineManager.isOnline()).toBe(false)

    setMockIsOnline(true)
    expect(onlineManager.isOnline()).toBe(true)

    cleanup()
  })

  it("connects focusManager to AppState transitions via setupQueryClientListeners", () => {
    const cleanup = setupQueryClientListeners()
    const emit = (
      AppState as unknown as { _emitChange: (status: string) => void }
    )._emitChange

    emit("background")
    expect(focusManager.isFocused()).toBe(false)

    emit("active")
    expect(focusManager.isFocused()).toBe(true)

    cleanup()
  })

  it("clears both persister and in-memory queryClient cache on clearQueryCache", async () => {
    const client = new QueryClient()
    client.setQueryData(["test-key"], { foo: "bar" })
    expect(client.getQueryData(["test-key"])).toEqual({ foo: "bar" })

    const removeSpy = vi.spyOn(asyncStoragePersister, "removeClient")

    await clearQueryCache(client)

    expect(client.getQueryData(["test-key"])).toBeUndefined()
    expect(removeSpy).toHaveBeenCalled()
  })
})

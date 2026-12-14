import type {
  CreateCustomThemeInput,
  CustomThemeRecord,
  MeThemeResponse,
  UpdateCustomThemeInput,
  UpdateThemePreferenceInput,
  UserThemePreference,
} from "@krew/contracts-theme"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api-client"

export const themeQueryKeys = {
  all: ["me", "theme"] as const,
  me: (userId?: string | null) => ["me", "theme", userId ?? "anon"] as const,
}

export function createThemeApi(client: ApiClient = apiClient) {
  return {
    async getMeTheme(options?: ApiRequestOptions): Promise<MeThemeResponse> {
      return apiResponse<MeThemeResponse>(
        options?.signal
          ? client.api.me.theme.$get(undefined, {
              init: { signal: options.signal },
            })
          : client.api.me.theme.$get(),
        "fetch theme preferences"
      )
    },

    async updatePreference(
      input: UpdateThemePreferenceInput,
      options?: ApiRequestOptions
    ): Promise<UserThemePreference> {
      return apiResponse<UserThemePreference>(
        client.api.me.theme.$put({ json: input }, ...rpcInitOptions(options)),
        "update theme preference"
      )
    },

    async createCustomTheme(
      input: CreateCustomThemeInput,
      options?: ApiRequestOptions
    ): Promise<CustomThemeRecord> {
      return apiResponse<CustomThemeRecord>(
        client.api.me["custom-themes"].$post(
          { json: input },
          ...rpcInitOptions(options)
        ),
        "create custom theme"
      )
    },

    async updateCustomTheme(
      id: string,
      input: UpdateCustomThemeInput,
      options?: ApiRequestOptions
    ): Promise<CustomThemeRecord> {
      return apiResponse<CustomThemeRecord>(
        client.api.me["custom-themes"][":id"].$patch(
          { param: { id }, json: input },
          ...rpcInitOptions(options)
        ),
        "update custom theme"
      )
    },

    async deleteCustomTheme(
      id: string,
      options?: ApiRequestOptions
    ): Promise<{ id: string }> {
      return apiResponse<{ id: string }>(
        client.api.me["custom-themes"][":id"].$delete(
          { param: { id } },
          ...rpcInitOptions(options)
        ),
        "delete custom theme"
      )
    },
  }
}

export function useMeThemeQuery(userId?: string | null) {
  return useQuery({
    queryKey: themeQueryKeys.me(userId),
    queryFn: ({ signal }) => createThemeApi().getMeTheme({ signal }),
    enabled: Boolean(userId),
  })
}

export function useUpdateThemePreferenceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateThemePreferenceInput) =>
      createThemeApi().updatePreference(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: themeQueryKeys.all })
    },
  })
}

export function useCreateCustomThemeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCustomThemeInput) =>
      createThemeApi().createCustomTheme(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: themeQueryKeys.all })
    },
  })
}

export function useDeleteCustomThemeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => createThemeApi().deleteCustomTheme(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: themeQueryKeys.all })
    },
  })
}

import { describe, expect, it, vi } from "vitest"

import type { ApiClient } from "@/lib/api"

import { createThemeApi } from "./theme-api"

describe("createThemeApi", () => {
  it("calls Hono RPC endpoints for get, updatePreference, create, update, and delete", async () => {
    const payload = {
      preference: {
        mode: "dark" as const,
        themeId: "indigo",
        activeCustomThemeId: null,
      },
      customThemes: [],
    }
    const created = {
      id: "11111111-1111-4111-8111-111111111111",
      name: "Coral",
      r: 234,
      g: 88,
      b: 12,
      tone: "warm" as const,
      createdAt: "2026-12-14T00:00:00.000Z",
      updatedAt: "2026-12-14T00:00:00.000Z",
    }

    const themeGet = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 }))
    const themePut = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify(payload.preference), { status: 200 })
      )
    const customPost = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(created), { status: 201 }))
    const customPatch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ...created, name: "Warm Coral" }), {
        status: 200,
      })
    )
    const customDelete = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ id: created.id }), { status: 200 })
      )

    const mockClient = {
      api: {
        me: {
          theme: {
            $get: themeGet,
            $put: themePut,
          },
          "custom-themes": {
            $post: customPost,
            ":id": {
              $patch: customPatch,
              $delete: customDelete,
            },
          },
        },
      },
    } as unknown as ApiClient

    const api = createThemeApi(mockClient)
    expect(await api.getMeTheme()).toEqual(payload)
    expect(
      await api.updatePreference({ mode: "dark", themeId: "indigo" })
    ).toEqual(payload.preference)
    expect(
      await api.createCustomTheme({
        name: "Coral",
        r: 234,
        g: 88,
        b: 12,
        tone: "warm",
      })
    ).toEqual(created)
    expect(
      await api.updateCustomTheme(created.id, { name: "Warm Coral" })
    ).toEqual({
      ...created,
      name: "Warm Coral",
    })
    expect(await api.deleteCustomTheme(created.id)).toEqual({ id: created.id })
  })
})

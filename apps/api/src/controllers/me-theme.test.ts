import {
  customThemeSchema,
  DEFAULT_USER_THEME_PREFERENCE,
  meThemeResponseSchema,
  userThemePreferenceSchema,
} from "@krew/contracts-theme"
import { ROLE_IDS } from "@krew/db/schema"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestApp, type TestApp } from "../testing"

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
}, 30_000)

afterAll(async () => {
  await t.drop()
})

const jsonHeaders = (cookie?: string): Record<string, string> => ({
  "content-type": "application/json",
  ...(cookie ? { cookie } : {}),
})

describe("User theme & custom theme routes (/api/me/theme, /api/me/custom-themes)", () => {
  it("rejects unauthenticated and forged requests across all theme endpoints", async () => {
    const endpoints = [
      t.app.request("/api/me/theme"),
      t.app.request("/api/me/theme", {
        method: "PUT",
        headers: jsonHeaders("better-auth.session_token=forged"),
        body: JSON.stringify({ mode: "dark", themeId: "indigo" }),
      }),
      t.app.request("/api/me/custom-themes", {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify({
          name: "Coral",
          r: 234,
          g: 88,
          b: 12,
          tone: "warm",
        }),
      }),
    ]

    for (const req of endpoints) {
      const res = await req
      expect(res.status).toBe(401)
    }
  })

  it("supports CRUD for multiple named custom themes, preference switching, user isolation, and active-delete fallback", async () => {
    const { cookie: aliceCookie } = await t.userWithRole(
      ROLE_IDS.employee,
      "+919900000201"
    )
    const { cookie: bobCookie } = await t.userWithRole(
      ROLE_IDS.employee,
      "+919900000202"
    )

    // Initial preference returns default without error
    const initialRes = await t.app.request("/api/me/theme", {
      headers: { cookie: aliceCookie },
    })
    expect(initialRes.status).toBe(200)
    expect(meThemeResponseSchema.parse(await initialRes.json())).toEqual({
      preference: DEFAULT_USER_THEME_PREFERENCE,
      customThemes: [],
    })

    // Create two custom themes
    const createCoralRes = await t.app.request("/api/me/custom-themes", {
      method: "POST",
      headers: jsonHeaders(aliceCookie),
      body: JSON.stringify({
        name: "Sunset Coral",
        r: 234,
        g: 88,
        b: 12,
        tone: "warm",
      }),
    })
    expect(createCoralRes.status).toBe(201)
    const coral = customThemeSchema.parse(await createCoralRes.json())

    const createOceanRes = await t.app.request("/api/me/custom-themes", {
      method: "POST",
      headers: jsonHeaders(aliceCookie),
      body: JSON.stringify({
        name: "Deep Ocean",
        r: 14,
        g: 165,
        b: 233,
        tone: "cool",
      }),
    })
    expect(createOceanRes.status).toBe(201)
    const ocean = customThemeSchema.parse(await createOceanRes.json())

    // Duplicate name for same user rejected with 409
    const duplicateRes = await t.app.request("/api/me/custom-themes", {
      method: "POST",
      headers: jsonHeaders(aliceCookie),
      body: JSON.stringify({
        name: "sunset coral",
        r: 120,
        g: 120,
        b: 120,
        tone: "balanced",
      }),
    })
    expect(duplicateRes.status).toBe(409)

    // Out-of-range RGB rejected with 400
    const badRgbRes = await t.app.request("/api/me/custom-themes", {
      method: "POST",
      headers: jsonHeaders(aliceCookie),
      body: JSON.stringify({
        name: "Invalid",
        r: 300,
        g: 10,
        b: 10,
        tone: "vibrant",
      }),
    })
    expect(badRgbRes.status).toBe(400)

    // Bob cannot activate, rename, or delete Alice's custom theme
    const bobActivate = await t.app.request("/api/me/theme", {
      method: "PUT",
      headers: jsonHeaders(bobCookie),
      body: JSON.stringify({
        mode: "dark",
        themeId: "custom",
        activeCustomThemeId: coral.id,
      }),
    })
    expect(bobActivate.status).toBe(404)

    const bobRename = await t.app.request(`/api/me/custom-themes/${coral.id}`, {
      method: "PATCH",
      headers: jsonHeaders(bobCookie),
      body: JSON.stringify({ name: "Hijacked" }),
    })
    expect(bobRename.status).toBe(404)

    const bobDelete = await t.app.request(`/api/me/custom-themes/${coral.id}`, {
      method: "DELETE",
      headers: { cookie: bobCookie },
    })
    expect(bobDelete.status).toBe(404)

    // Alice switches to Indigo preset, then activates Ocean custom theme in dark mode
    const presetRes = await t.app.request("/api/me/theme", {
      method: "PUT",
      headers: jsonHeaders(aliceCookie),
      body: JSON.stringify({ mode: "light", themeId: "indigo" }),
    })
    expect(presetRes.status).toBe(200)
    expect(userThemePreferenceSchema.parse(await presetRes.json())).toEqual({
      mode: "light",
      themeId: "indigo",
      activeCustomThemeId: null,
    })

    const activateOceanRes = await t.app.request("/api/me/theme", {
      method: "PUT",
      headers: jsonHeaders(aliceCookie),
      body: JSON.stringify({
        mode: "dark",
        themeId: "custom",
        activeCustomThemeId: ocean.id,
      }),
    })
    expect(activateOceanRes.status).toBe(200)
    expect(
      userThemePreferenceSchema.parse(await activateOceanRes.json())
    ).toEqual({
      mode: "dark",
      themeId: "custom",
      activeCustomThemeId: ocean.id,
    })

    // Rename Ocean custom theme
    const renameRes = await t.app.request(`/api/me/custom-themes/${ocean.id}`, {
      method: "PATCH",
      headers: jsonHeaders(aliceCookie),
      body: JSON.stringify({ name: "Nordic Fjord" }),
    })
    expect(renameRes.status).toBe(200)
    expect(customThemeSchema.parse(await renameRes.json()).name).toBe(
      "Nordic Fjord"
    )

    // Delete active custom theme -> falls back safely to default theme
    const deleteRes = await t.app.request(`/api/me/custom-themes/${ocean.id}`, {
      method: "DELETE",
      headers: { cookie: aliceCookie },
    })
    expect(deleteRes.status).toBe(200)

    const afterDelete = meThemeResponseSchema.parse(
      await (
        await t.app.request("/api/me/theme", {
          headers: { cookie: aliceCookie },
        })
      ).json()
    )
    expect(afterDelete.preference).toEqual({
      mode: "dark",
      themeId: "krew-green",
      activeCustomThemeId: null,
    })
    expect(afterDelete.customThemes.map((item) => item.id)).toEqual([coral.id])
  })
})

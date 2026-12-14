import {
  DEFAULT_USER_THEME_PREFERENCE,
  MAX_CUSTOM_THEMES_PER_USER,
  type CreateCustomThemeOutput,
  type CustomThemeRecord,
  type UserThemePreference,
} from "@krew/contracts-theme"
import { ConflictError, NotFoundError } from "@krew/infra/errors"
import { CUSTOM_THEME_ID, DEFAULT_THEME_ID } from "@krew/ui-shared/themes"
import { beforeEach, describe, expect, it } from "vitest"

import type { IThemeRepository } from "../repositories/theme-repository"
import { ThemeService } from "./theme-service"

function createMockRepo(): IThemeRepository {
  const prefs = new Map<string, UserThemePreference>()
  const themes: (CustomThemeRecord & { userId: string })[] = []
  let seq = 1

  return {
    async findPreferenceByUserId(userId) {
      return prefs.get(userId) ?? null
    },
    async upsertPreference(userId, data) {
      prefs.set(userId, data)
      return data
    },
    async listCustomThemesByUserId(userId) {
      return themes
        .filter((item) => item.userId === userId)
        .map(({ userId: _userId, ...record }) => record)
    },
    async findCustomThemeById(userId, id) {
      const found = themes.find(
        (item) => item.userId === userId && item.id === id
      )
      if (!found) return null
      const { userId: _userId, ...record } = found
      return record
    },
    async findCustomThemeByName(userId, name, excludeId) {
      const lower = name.trim().toLowerCase()
      const found = themes.find(
        (item) =>
          item.userId === userId &&
          item.name.toLowerCase() === lower &&
          item.id !== excludeId
      )
      if (!found) return null
      const { userId: _userId, ...record } = found
      return record
    },
    async createCustomTheme(
      userId: string,
      data: CreateCustomThemeOutput
    ): Promise<CustomThemeRecord> {
      const now = new Date().toISOString()
      const created = {
        id: `00000000-0000-4000-8000-${String(seq++).padStart(12, "0")}`,
        userId,
        name: data.name,
        r: data.r,
        g: data.g,
        b: data.b,
        tone: data.tone,
        createdAt: now,
        updatedAt: now,
      }
      themes.push(created)
      const { userId: _userId, ...record } = created
      return record
    },
    async updateCustomTheme(userId, id, patch) {
      const index = themes.findIndex(
        (item) => item.userId === userId && item.id === id
      )
      const current = themes[index]!
      const updated = {
        ...current,
        ...patch,
        updatedAt: new Date().toISOString(),
      }
      themes[index] = updated
      const { userId: _userId, ...record } = updated
      return record
    },
    async deleteCustomThemeAndResetIfActive(userId, id, fallbackThemeId) {
      const index = themes.findIndex(
        (item) => item.userId === userId && item.id === id
      )
      if (index === -1) return false
      themes.splice(index, 1)
      const pref = prefs.get(userId)
      if (pref?.activeCustomThemeId === id) {
        prefs.set(userId, {
          ...pref,
          themeId: fallbackThemeId,
          activeCustomThemeId: null,
        })
      }
      return true
    },
  }
}

describe("ThemeService", () => {
  let service: ThemeService

  beforeEach(() => {
    service = new ThemeService(createMockRepo())
  })

  it("returns default preference and empty list for a new user", async () => {
    expect(await service.getForUser("user-1")).toEqual({
      preference: DEFAULT_USER_THEME_PREFERENCE,
      customThemes: [],
    })
  })

  it("creates multiple named custom themes, prevents duplicates/limits, and isolates users", async () => {
    const coral = await service.createCustomThemeForUser("user-1", {
      name: "Sunset Coral",
      r: 234,
      g: 88,
      b: 12,
      tone: "warm",
    })
    const ocean = await service.createCustomThemeForUser("user-1", {
      name: "Deep Tide",
      r: 2,
      g: 132,
      b: 199,
      tone: "cool",
    })

    expect(coral.id).not.toBe(ocean.id)

    await expect(
      service.createCustomThemeForUser("user-1", {
        name: "sunset coral",
        r: 200,
        g: 80,
        b: 20,
        tone: "warm",
      })
    ).rejects.toBeInstanceOf(ConflictError)

    // User 2 cannot activate User 1's custom theme
    await expect(
      service.updatePreferenceForUser("user-2", {
        mode: "dark",
        themeId: CUSTOM_THEME_ID,
        activeCustomThemeId: coral.id,
      })
    ).rejects.toBeInstanceOf(NotFoundError)

    // User 1 activates Coral, then deletes Coral -> falls back to default preset
    await service.updatePreferenceForUser("user-1", {
      mode: "dark",
      themeId: CUSTOM_THEME_ID,
      activeCustomThemeId: coral.id,
    })

    await service.deleteCustomThemeForUser("user-1", coral.id)
    const afterDelete = await service.getForUser("user-1")
    expect(afterDelete.preference).toEqual({
      mode: "dark",
      themeId: DEFAULT_THEME_ID,
      activeCustomThemeId: null,
    })
    expect(afterDelete.customThemes.map((t) => t.name)).toEqual(["Deep Tide"])
  })

  it("enforces max custom theme limit and updates names/RGB via patch", async () => {
    const created: CustomThemeRecord[] = []
    for (let i = 0; i < MAX_CUSTOM_THEMES_PER_USER; i++) {
      created.push(
        await service.createCustomThemeForUser("user-limit", {
          name: `Palette ${i}`,
          r: 10 + i,
          g: 50,
          b: 150,
          tone: "balanced",
        })
      )
    }

    await expect(
      service.createCustomThemeForUser("user-limit", {
        name: "Overflow",
        r: 0,
        g: 0,
        b: 0,
        tone: "balanced",
      })
    ).rejects.toBeInstanceOf(ConflictError)

    const renamed = await service.updateCustomThemeForUser(
      "user-limit",
      created[0]!.id,
      { name: "Renamed Palette", r: 99 }
    )
    expect(renamed.name).toBe("Renamed Palette")
    expect(renamed.r).toBe(99)
  })
})

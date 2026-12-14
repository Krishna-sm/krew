import {
  type CreateCustomThemeOutput,
  type CustomThemeRecord,
  DEFAULT_USER_THEME_PREFERENCE,
  MAX_CUSTOM_THEMES_PER_USER,
  type MeThemeResponse,
  type UpdateCustomThemeOutput,
  type UpdateThemePreferenceOutput,
  type UserThemePreference,
} from "@krew/contracts-theme"
import { ConflictError, NotFoundError } from "@krew/infra/errors"
import { buildRowPatch } from "@krew/infra/validation"
import { CUSTOM_THEME_ID, DEFAULT_THEME_ID } from "@krew/ui-shared/themes"

import type { IThemeRepository } from "../repositories/theme-repository"

export class ThemeService {
  constructor(private readonly themes: IThemeRepository) {}

  async getForUser(userId: string): Promise<MeThemeResponse> {
    const [preference, customThemes] = await Promise.all([
      this.themes.findPreferenceByUserId(userId),
      this.themes.listCustomThemesByUserId(userId),
    ])

    return {
      preference: preference ?? DEFAULT_USER_THEME_PREFERENCE,
      customThemes,
    }
  }

  async updatePreferenceForUser(
    userId: string,
    input: UpdateThemePreferenceOutput
  ): Promise<UserThemePreference> {
    let activeCustomThemeId: string | null = null

    if (input.themeId === CUSTOM_THEME_ID) {
      const targetId = input.activeCustomThemeId ?? null
      const owned = targetId
        ? await this.themes.findCustomThemeById(userId, targetId)
        : null
      if (!owned) {
        throw new NotFoundError(
          "CUSTOM_THEME_NOT_FOUND",
          "Saved custom theme was not found.",
          { activeCustomThemeId: targetId }
        )
      }
      activeCustomThemeId = owned.id
    }

    return this.themes.upsertPreference(userId, {
      mode: input.mode,
      themeId: input.themeId,
      activeCustomThemeId,
    })
  }

  async createCustomThemeForUser(
    userId: string,
    input: CreateCustomThemeOutput
  ): Promise<CustomThemeRecord> {
    const [existingList, duplicateName] = await Promise.all([
      this.themes.listCustomThemesByUserId(userId),
      this.themes.findCustomThemeByName(userId, input.name),
    ])

    if (duplicateName) {
      throw new ConflictError(
        "CUSTOM_THEME_NAME_EXISTS",
        `Custom theme "${input.name}" already exists.`,
        { name: input.name }
      )
    }

    if (existingList.length >= MAX_CUSTOM_THEMES_PER_USER) {
      throw new ConflictError(
        "CUSTOM_THEME_LIMIT_REACHED",
        `Maximum of ${MAX_CUSTOM_THEMES_PER_USER} saved custom themes reached.`,
        { limit: MAX_CUSTOM_THEMES_PER_USER }
      )
    }

    return this.themes.createCustomTheme(userId, input)
  }

  async updateCustomThemeForUser(
    userId: string,
    id: string,
    input: UpdateCustomThemeOutput
  ): Promise<CustomThemeRecord> {
    const current = await this.themes.findCustomThemeById(userId, id)
    if (!current) {
      throw new NotFoundError(
        "CUSTOM_THEME_NOT_FOUND",
        `Custom theme "${id}" was not found.`,
        { id }
      )
    }

    if (input.name !== undefined && input.name !== current.name) {
      const duplicate = await this.themes.findCustomThemeByName(
        userId,
        input.name,
        id
      )
      if (duplicate) {
        throw new ConflictError(
          "CUSTOM_THEME_NAME_EXISTS",
          `Custom theme "${input.name}" already exists.`,
          { name: input.name }
        )
      }
    }

    const patch = buildRowPatch(
      {
        name: current.name,
        r: current.r,
        g: current.g,
        b: current.b,
        tone: current.tone,
      },
      {
        name: input.name ?? current.name,
        r: input.r ?? current.r,
        g: input.g ?? current.g,
        b: input.b ?? current.b,
        tone: input.tone ?? current.tone,
      }
    )

    if (Object.keys(patch).length === 0) {
      return current
    }

    return this.themes.updateCustomTheme(userId, id, patch)
  }

  async deleteCustomThemeForUser(
    userId: string,
    id: string
  ): Promise<{ id: string }> {
    const deleted = await this.themes.deleteCustomThemeAndResetIfActive(
      userId,
      id,
      DEFAULT_THEME_ID
    )
    if (!deleted) {
      throw new NotFoundError(
        "CUSTOM_THEME_NOT_FOUND",
        `Custom theme "${id}" was not found.`,
        { id }
      )
    }
    return { id }
  }
}

import {
  CUSTOM_THEME_ID,
  CUSTOM_THEME_TONES,
  DEFAULT_THEME_ID,
  THEME_PREFERENCES,
  THEME_REGISTRY,
} from "@krew/ui-shared/themes"
import { z } from "zod"

export const MAX_CUSTOM_THEMES_PER_USER = 12
export const CUSTOM_THEME_NAME_MAX_LENGTH = 48

export const themePreferenceValueSchema = z.enum(THEME_PREFERENCES)
export const customThemeToneSchema = z.enum(CUSTOM_THEME_TONES)

export const rgbChannelSchema = z.number().int().min(0).max(255)

export const rgbColorSchema = z.object({
  r: rgbChannelSchema,
  g: rgbChannelSchema,
  b: rgbChannelSchema,
})

export const customThemeIdParamSchema = z.object({
  id: z.string().uuid(),
})

export const customThemeNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(CUSTOM_THEME_NAME_MAX_LENGTH)

export const createCustomThemeSchema = z.object({
  name: customThemeNameSchema,
  r: rgbChannelSchema,
  g: rgbChannelSchema,
  b: rgbChannelSchema,
  tone: customThemeToneSchema,
})

export const updateCustomThemeSchema = z
  .object({
    name: customThemeNameSchema.optional(),
    r: rgbChannelSchema.optional(),
    g: rgbChannelSchema.optional(),
    b: rgbChannelSchema.optional(),
    tone: customThemeToneSchema.optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.r !== undefined ||
      data.g !== undefined ||
      data.b !== undefined ||
      data.tone !== undefined,
    { message: "Provide at least one field to update." }
  )

export const customThemeSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  r: rgbChannelSchema,
  g: rgbChannelSchema,
  b: rgbChannelSchema,
  tone: customThemeToneSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const themeIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(48)
  .refine((id) => id === CUSTOM_THEME_ID || THEME_REGISTRY.has(id), {
    message: "Unknown theme preset.",
  })

export const userThemePreferenceSchema = z.object({
  mode: themePreferenceValueSchema,
  themeId: themeIdSchema,
  activeCustomThemeId: z.string().uuid().nullable(),
})

export const updateThemePreferenceSchema = z
  .object({
    mode: themePreferenceValueSchema,
    themeId: themeIdSchema,
    activeCustomThemeId: z.string().uuid().nullable().optional(),
  })
  .refine(
    (data) =>
      data.themeId !== CUSTOM_THEME_ID || Boolean(data.activeCustomThemeId),
    {
      message: "activeCustomThemeId is required when themeId is custom.",
      path: ["activeCustomThemeId"],
    }
  )

export const meThemeResponseSchema = z.object({
  preference: userThemePreferenceSchema,
  customThemes: z.array(customThemeSchema),
})

export const DEFAULT_USER_THEME_PREFERENCE: UserThemePreference = {
  mode: "system",
  themeId: DEFAULT_THEME_ID,
  activeCustomThemeId: null,
}

export type CreateCustomThemeInput = z.input<typeof createCustomThemeSchema>
export type CreateCustomThemeOutput = z.output<typeof createCustomThemeSchema>
export type UpdateCustomThemeInput = z.input<typeof updateCustomThemeSchema>
export type UpdateCustomThemeOutput = z.output<typeof updateCustomThemeSchema>
export type CustomThemeRecord = z.output<typeof customThemeSchema>
export type UserThemePreference = z.output<typeof userThemePreferenceSchema>
export type UpdateThemePreferenceInput = z.input<
  typeof updateThemePreferenceSchema
>
export type UpdateThemePreferenceOutput = z.output<
  typeof updateThemePreferenceSchema
>
export type MeThemeResponse = z.output<typeof meThemeResponseSchema>

export const createCustomThemeMessages = {
  name: {
    required: "Enter a theme name.",
    tooLong: `Theme name must be ${CUSTOM_THEME_NAME_MAX_LENGTH} characters or less.`,
  },
  r: { invalid: "Red channel must be an integer between 0 and 255." },
  g: { invalid: "Green channel must be an integer between 0 and 255." },
  b: { invalid: "Blue channel must be an integer between 0 and 255." },
  tone: { invalid: "Choose a valid tone style." },
} as const

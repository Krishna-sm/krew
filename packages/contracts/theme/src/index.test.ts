import { describe, expect, it } from "vitest"

import {
  createCustomThemeSchema,
  meThemeResponseSchema,
  updateCustomThemeSchema,
  updateThemePreferenceSchema,
} from "./index"

const SAMPLE_UUID = "11111111-1111-4111-8111-111111111111"

describe("@krew/contracts-theme", () => {
  it("validates and trims createCustomThemeSchema", () => {
    const parsed = createCustomThemeSchema.parse({
      name: "  Sunset Coral  ",
      r: 234,
      g: 88,
      b: 12,
      tone: "warm",
    })
    expect(parsed).toEqual({
      name: "Sunset Coral",
      r: 234,
      g: 88,
      b: 12,
      tone: "warm",
    })

    expect(() =>
      createCustomThemeSchema.parse({
        name: "   ",
        r: 234,
        g: 88,
        b: 12,
        tone: "warm",
      })
    ).toThrow()

    expect(() =>
      createCustomThemeSchema.parse({
        name: "Invalid Blue",
        r: 10,
        g: 20,
        b: 256,
        tone: "cool",
      })
    ).toThrow()
  })

  it("rejects empty updates on updateCustomThemeSchema", () => {
    expect(() => updateCustomThemeSchema.parse({})).toThrow()
    expect(updateCustomThemeSchema.parse({ name: "Renamed" })).toEqual({
      name: "Renamed",
    })
  })

  it("enforces preset membership and activeCustomThemeId pairing on updateThemePreferenceSchema", () => {
    expect(
      updateThemePreferenceSchema.parse({
        mode: "dark",
        themeId: "indigo",
      })
    ).toEqual({
      mode: "dark",
      themeId: "indigo",
    })

    expect(() =>
      updateThemePreferenceSchema.parse({
        mode: "light",
        themeId: "non-existent-preset",
      })
    ).toThrow()

    expect(() =>
      updateThemePreferenceSchema.parse({
        mode: "light",
        themeId: "custom",
        activeCustomThemeId: null,
      })
    ).toThrow()

    expect(
      updateThemePreferenceSchema.parse({
        mode: "dark",
        themeId: "custom",
        activeCustomThemeId: SAMPLE_UUID,
      })
    ).toEqual({
      mode: "dark",
      themeId: "custom",
      activeCustomThemeId: SAMPLE_UUID,
    })
  })

  it("validates complete meThemeResponseSchema payload", () => {
    const now = "2026-12-14T10:00:00.000Z"
    const parsed = meThemeResponseSchema.parse({
      preference: {
        mode: "light",
        themeId: "custom",
        activeCustomThemeId: SAMPLE_UUID,
      },
      customThemes: [
        {
          id: SAMPLE_UUID,
          name: "Coral Breeze",
          r: 210,
          g: 90,
          b: 45,
          tone: "warm",
          createdAt: now,
          updatedAt: now,
        },
      ],
    })
    expect(parsed.customThemes).toHaveLength(1)
  })
})

import type { ColorName } from "../tokens/tokens"

export const THEME_MODES = ["light", "dark"] as const
export type ThemeMode = (typeof THEME_MODES)[number]

export const THEME_PREFERENCES = ["system", "light", "dark"] as const
export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export const THEME_STATUSES = ["stable", "preview"] as const
export type ThemeStatus = (typeof THEME_STATUSES)[number]

export type HexColor = `#${string}`

export interface ColorPair {
  readonly light: HexColor
  readonly dark: HexColor
}

export type ThemeColors = Readonly<Record<ColorName, ColorPair>>

export type ResolvedThemeColors = Readonly<Record<ColorName, HexColor>>

export interface ThemeKrewMark {
  readonly background: HexColor
  readonly letter: HexColor
  readonly dot: HexColor
}

export interface ThemeContract {
  readonly id: string
  readonly label: string
  readonly description: string
  readonly extends?: string
  readonly status: ThemeStatus
  readonly colors: ThemeColors
  readonly krewMark: ThemeKrewMark
}

export type RawColorMap = Readonly<
  Record<ColorName, { readonly light: string; readonly dark: string }>
>

export interface RawKrewMark {
  readonly background: string
  readonly letter: string
  readonly dot: string
}

export interface ThemeInput {
  readonly id: string
  readonly label: string
  readonly description: string
  readonly status?: ThemeStatus
  readonly colors: RawColorMap
  readonly krewMark: RawKrewMark
}

export type ThemeColorOverrides = Partial<
  Record<ColorName, Partial<{ readonly light: string; readonly dark: string }>>
>

export interface ThemeOverrides {
  readonly id: string
  readonly label: string
  readonly description: string
  readonly status?: ThemeStatus
  readonly colors?: ThemeColorOverrides
  readonly krewMark?: Partial<RawKrewMark>
}

export interface ThemeFactory {
  readonly base: ThemeContract
  extend(overrides: ThemeOverrides): ThemeContract
}

export interface ThemeListOptions {
  readonly status?: ThemeStatus
}

export interface ThemeRegistry {
  readonly defaultTheme: ThemeContract
  get(id?: string | null): ThemeContract
  has(id: string): boolean
  list(options?: ThemeListOptions): readonly ThemeContract[]
  resolveColors(
    id: string | null | undefined,
    mode: ThemeMode
  ): ResolvedThemeColors
}

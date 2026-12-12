import type { ColorName } from "../tokens/tokens"
import type {
  ColorPair,
  HexColor,
  RawColorMap,
  RawKrewMark,
  ThemeColors,
  ThemeContract,
  ThemeFactory,
  ThemeInput,
  ThemeKrewMark,
  ThemeOverrides,
} from "./contract"

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/
const THEME_ID_PATTERN = /^[a-z][a-z0-9-]*$/

export function isHexColor(value: string): value is HexColor {
  return HEX_COLOR_PATTERN.test(value)
}

export function assertValidHex(value: string, label: string): HexColor {
  if (!isHexColor(value)) {
    throw new Error(
      `Invalid hex color for "${label}": "${value}". Expected #rrggbb format.`
    )
  }
  return value
}

function assertValidId(id: string): string {
  if (!THEME_ID_PATTERN.test(id)) {
    throw new Error(
      `Invalid theme id "${id}". Expected lowercase kebab-case matching ${THEME_ID_PATTERN}.`
    )
  }
  return id
}

function buildColors(
  baseColors: RawColorMap,
  overrides?: ThemeOverrides["colors"]
): ThemeColors {
  const result = {} as Record<ColorName, ColorPair>

  for (const name of Object.keys(baseColors) as ColorName[]) {
    const basePair = baseColors[name]
    const overridePair = overrides?.[name]
    result[name] = {
      light: assertValidHex(
        overridePair?.light ?? basePair.light,
        `${name}.light`
      ),
      dark: assertValidHex(overridePair?.dark ?? basePair.dark, `${name}.dark`),
    }
  }

  return result
}

function buildKrewMark(mark: RawKrewMark, id: string): ThemeKrewMark {
  return {
    background: assertValidHex(mark.background, `${id}.krewMark.background`),
    letter: assertValidHex(mark.letter, `${id}.krewMark.letter`),
    dot: assertValidHex(mark.dot, `${id}.krewMark.dot`),
  }
}

export function createDefaultTheme(input: ThemeInput): ThemeContract {
  const id = assertValidId(input.id)
  return {
    id,
    label: input.label,
    description: input.description,
    status: input.status ?? "stable",
    colors: buildColors(input.colors),
    krewMark: buildKrewMark(input.krewMark, id),
  }
}

export function extendTheme(
  base: ThemeContract,
  overrides: ThemeOverrides
): ThemeContract {
  const id = assertValidId(overrides.id)
  const mergedColors = buildColors(base.colors, overrides.colors)

  return {
    id,
    label: overrides.label,
    description: overrides.description,
    extends: base.id,
    status: overrides.status ?? "preview",
    colors: mergedColors,
    krewMark: buildKrewMark(
      {
        background:
          overrides.krewMark?.background ?? mergedColors["brand-strong"].light,
        letter: overrides.krewMark?.letter ?? mergedColors.surface.light,
        dot: overrides.krewMark?.dot ?? mergedColors.brand.dark,
      },
      id
    ),
  }
}

export function createThemeFactory(base: ThemeContract): ThemeFactory {
  return {
    base,
    extend: (overrides: ThemeOverrides) => extendTheme(base, overrides),
  }
}

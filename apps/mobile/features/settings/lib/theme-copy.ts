import type { TranslationKey } from "@krew/locals"
import type { ThemeContract } from "@krew/ui-shared/themes"

const PRESET_COPY_KEYS: Record<
  string,
  { readonly label: TranslationKey; readonly description: TranslationKey }
> = {
  "krew-green": {
    label: "common.theme.presets.krew-green.label",
    description: "common.theme.presets.krew-green.description",
  },
  indigo: {
    label: "common.theme.presets.indigo.label",
    description: "common.theme.presets.indigo.description",
  },
}

export function getThemeCopy(
  theme: ThemeContract,
  t: (key: TranslationKey) => string
) {
  const presetKeys = PRESET_COPY_KEYS[theme.id]
  return {
    label: presetKeys ? t(presetKeys.label) : theme.label,
    description: presetKeys ? t(presetKeys.description) : theme.description,
  }
}

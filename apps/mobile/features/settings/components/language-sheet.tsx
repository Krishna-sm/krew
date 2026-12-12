import { locales, type Locale, type TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { RadioGroup } from "@krew/ui-native/components/radio-group"
import { Typography } from "@krew/ui-native/components/typography"
import { useTheme } from "@krew/ui-native/theme"
import { View } from "react-native"

import type { LanguageSheetProps } from "../types"

const LANGUAGE_LABELS: Record<Locale, TranslationKey> = {
  en: "common.language.english",
  hi: "common.language.hindi",
}

export function LanguageSheet({
  open,
  onOpenChange,
  currentLanguage,
  onSelectLanguage,
  testID = "language-sheet",
}: LanguageSheetProps) {
  const { t } = useT()
  const isDark = useTheme().mode === "dark"

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} snapPoints={["35%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />
      <BottomSheet.Header>
        <BottomSheet.Title>{t("common.settings.language")}</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>
      <BottomSheet.Body>
        <View testID={testID} className="flex-col gap-2 py-2">
          {locales.map((code) => {
            const isSelected = currentLanguage === code
            const labelKey = LANGUAGE_LABELS[code]
            return (
              <Button
                key={code}
                variant="ghost"
                onPress={() => {
                  onSelectLanguage(code)
                  onOpenChange(false)
                }}
                accessibilityLabel={t(labelKey)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                testID={`language-option-${code}`}
                style={({ pressed }) => ({
                  justifyContent: "space-between",
                  transform: [{ scale: 1 }],
                  backgroundColor: pressed
                    ? isDark
                      ? "rgba(255, 255, 255, 0.08)"
                      : "rgba(0, 0, 0, 0.05)"
                    : "transparent",
                })}
                className="w-full flex-row items-center justify-between rounded-button px-3 py-3"
              >
                <Typography variant="body-14-medium" color="text">
                  {t(labelKey)}
                </Typography>
                <RadioGroup.Indicator
                  selected={isSelected}
                  testID={`language-radio-${code}`}
                />
              </Button>
            )
          })}
        </View>
      </BottomSheet.Body>
    </BottomSheet>
  )
}

import type { TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Icon, type IconName } from "@krew/ui-native/components/icon"
import { RadioGroup } from "@krew/ui-native/components/radio-group"
import { Typography } from "@krew/ui-native/components/typography"
import { useTheme } from "@krew/ui-native/theme"
import {
  THEME_PREFERENCES,
  type ThemeContract,
  type ThemePreference,
} from "@krew/ui-shared/themes"
import type { ColorName } from "@krew/ui-shared/tokens"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import type { ThemeScreenProps } from "../types"
import { SettingSection } from "./setting-section"

const MODE_META: Record<
  ThemePreference,
  { readonly icon: IconName; readonly labelKey: TranslationKey }
> = {
  system: { icon: "Settings", labelKey: "common.theme.system" },
  light: { icon: "Sun", labelKey: "common.theme.light" },
  dark: { icon: "Moon", labelKey: "common.theme.dark" },
}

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

const SWATCH_TOKENS: readonly ColorName[] = [
  "brand",
  "brand-strong",
  "bg",
  "surface",
]

function ThemeSwatchStrip({
  theme,
  mode,
}: {
  theme: ThemeContract
  mode: "light" | "dark"
}) {
  return (
    <View
      testID={`theme-swatches-${theme.id}`}
      className="flex-row items-center gap-1"
    >
      {SWATCH_TOKENS.map((token) => (
        <View
          key={token}
          testID={`theme-swatch-${theme.id}-${token}`}
          className="h-4 w-4 rounded-full border border-border"
          style={{ backgroundColor: theme.colors[token][mode] }}
        />
      ))}
    </View>
  )
}

function getThemeCopy(theme: ThemeContract, t: ReturnType<typeof useT>["t"]) {
  const presetKeys = PRESET_COPY_KEYS[theme.id]
  return {
    label: presetKeys ? t(presetKeys.label) : theme.label,
    description: presetKeys ? t(presetKeys.description) : theme.description,
  }
}

export function ThemeScreen({
  themes,
  activeThemeId,
  preference,
  resolvedMode,
  onSelectTheme,
  onSelectPreference,
  onBack,
  testID = "theme-screen",
}: ThemeScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const isDark = useTheme().mode === "dark"
  const [pendingThemeId, setPendingThemeId] = React.useState<string | null>(
    null
  )

  const pendingTheme = pendingThemeId
    ? (themes.find((item) => item.id === pendingThemeId) ?? null)
    : null

  const handleRequestThemeSwitch = (nextId: string) => {
    if (nextId === activeThemeId) return
    setPendingThemeId(nextId)
  }

  const handleConfirmThemeSwitch = () => {
    if (!pendingTheme) return
    const nextId = pendingTheme.id
    setPendingThemeId(null)
    onSelectTheme(nextId)
  }

  return (
    <View testID={testID} className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none" className="bg-bg">
        {onBack ? (
          <Header.BackButton
            onPress={onBack}
            accessibilityLabel={t("common.actions.back")}
            testID="theme-back-button"
          />
        ) : null}
        <Header.Content>
          <Header.Title alignment={onBack ? "center" : "left"}>
            {t("common.theme.title")}
          </Header.Title>
        </Header.Content>
        {onBack ? <View className="h-10 w-10" /> : null}
      </Header>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + 40,
          gap: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Typography variant="body-14" color="text-muted">
          {t("common.theme.subtitle")}
        </Typography>

        <SettingSection
          title={t("common.theme.modeLabel")}
          testID="theme-mode-section"
        >
          <View className="mt-1 flex-row gap-2">
            {THEME_PREFERENCES.map((item) => {
              const isSelected = preference === item
              const meta = MODE_META[item]
              const itemColor = isSelected
                ? isDark
                  ? "bg"
                  : "surface"
                : "text"
              return (
                <Button
                  key={item}
                  variant={isSelected ? "primary" : "secondary"}
                  size="sm"
                  onPress={() => onSelectPreference(item)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={t(meta.labelKey)}
                  testID={`theme-mode-${item}`}
                  className="flex-1 gap-1.5"
                >
                  <Icon name={meta.icon} size={16} color={itemColor} />
                  <Typography variant="caption-12-medium" color={itemColor}>
                    {t(meta.labelKey)}
                  </Typography>
                </Button>
              )
            })}
          </View>
        </SettingSection>

        <SettingSection
          title={t("common.theme.paletteLabel")}
          testID="theme-palette-section"
        >
          <Card
            padding="none"
            className="mt-1 overflow-hidden"
            testID="theme-palette-card"
          >
            {themes.map((item, index) => {
              const isSelected = item.id === activeThemeId
              const { label: itemLabel, description: itemDescription } =
                getThemeCopy(item, t)
              return (
                <React.Fragment key={item.id}>
                  {index > 0 ? <View className="h-px bg-border" /> : null}
                  <Button
                    variant="ghost"
                    onPress={() => handleRequestThemeSwitch(item.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={itemLabel}
                    testID={`theme-option-${item.id}`}
                    style={({ pressed }) => ({
                      width: "100%",
                      justifyContent: "space-between",
                      borderRadius: 0,
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                      transform: [{ scale: 1 }],
                      backgroundColor: pressed
                        ? isDark
                          ? "rgba(255, 255, 255, 0.08)"
                          : "rgba(0, 0, 0, 0.05)"
                        : "transparent",
                    })}
                    className="w-full flex-row items-center justify-between"
                  >
                    <View className="flex-1 flex-row items-center gap-3 pr-3">
                      <ThemeSwatchStrip theme={item} mode={resolvedMode} />
                      <View className="flex-1 gap-0.5">
                        <Typography variant="body-14-medium" color="text">
                          {itemLabel}
                        </Typography>
                        <Typography
                          variant="caption-12"
                          color="text-muted"
                          numberOfLines={2}
                        >
                          {itemDescription}
                        </Typography>
                      </View>
                    </View>
                    <RadioGroup.Indicator
                      selected={isSelected}
                      testID={`theme-radio-${item.id}`}
                    />
                  </Button>
                </React.Fragment>
              )
            })}
          </Card>
        </SettingSection>
      </ScrollView>

      <Alert
        open={Boolean(pendingTheme)}
        onOpenChange={(open) => {
          if (!open) setPendingThemeId(null)
        }}
        testID="theme-switch-alert"
        brand={
          <View className="size-12 items-center justify-center rounded-full bg-brand-soft">
            <Icon name="Palette" size={24} color="brand-text" />
          </View>
        }
        title={t("common.theme.switchConfirmTitle")}
        description={
          pendingTheme
            ? t("common.theme.switchConfirmDescription", {
                theme: getThemeCopy(pendingTheme, t).label,
              })
            : undefined
        }
        actions={[
          {
            children: t("common.actions.cancel"),
            variant: "secondary",
            onPress: () => setPendingThemeId(null),
            testID: "theme-switch-cancel",
          },
          {
            children: t("common.actions.switch"),
            variant: "primary",
            onPress: handleConfirmThemeSwitch,
            testID: "theme-switch-confirm",
          },
        ]}
      />
    </View>
  )
}

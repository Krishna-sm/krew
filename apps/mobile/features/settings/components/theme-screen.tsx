import type { TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Icon, type IconName } from "@krew/ui-native/components/icon"
import { RadioGroup } from "@krew/ui-native/components/radio-group"
import { Switch } from "@krew/ui-native/components/switch"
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
  const [previewChecked, setPreviewChecked] = React.useState(true)

  const activeTheme =
    themes.find((item) => item.id === activeThemeId) ?? themes[0]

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
          title={t("common.theme.previewLabel")}
          testID="theme-preview-section"
        >
          <Card variant="highlight" padding="md" testID="theme-preview-card">
            <Card.Header>
              <View className="flex-row items-center justify-between gap-2">
                <Card.Title variant="subhead-16">
                  {activeTheme
                    ? activeTheme.label
                    : t("common.theme.previewTitle")}
                </Card.Title>
                <Badge
                  variant="success"
                  dot
                  label={t("common.theme.previewBadge")}
                  testID="theme-preview-badge"
                />
              </View>
              <Card.Description>
                {t("common.theme.previewDescription")}
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <View className="flex-row items-center justify-between py-1">
                <Typography variant="body-14-medium" color="text">
                  {t("common.theme.previewToggle")}
                </Typography>
                <Switch
                  checked={previewChecked}
                  onCheckedChange={setPreviewChecked}
                  accessibilityLabel={t("common.theme.previewToggle")}
                  testID="theme-preview-switch"
                />
              </View>
            </Card.Content>
            <Card.Footer className="justify-between">
              <Typography variant="caption-12" color="text-muted">
                {t(MODE_META[preference].labelKey)}
              </Typography>
              <Button
                variant="primary"
                size="sm"
                onPress={() => setPreviewChecked((prev) => !prev)}
                testID="theme-preview-button"
              >
                <Button.Label>{t("common.actions.apply")}</Button.Label>
              </Button>
            </Card.Footer>
          </Card>
        </SettingSection>

        <SettingSection
          title={t("common.theme.modeLabel")}
          testID="theme-mode-section"
        >
          <View className="mt-1 flex-row gap-2">
            {THEME_PREFERENCES.map((item) => {
              const isSelected = preference === item
              const meta = MODE_META[item]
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
                  <Icon
                    name={meta.icon}
                    size={16}
                    color={isSelected ? (isDark ? "bg" : "surface") : "text"}
                  />
                  <Typography
                    variant="caption-12-medium"
                    color={isSelected ? (isDark ? "bg" : "surface") : "text"}
                  >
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
          <Card padding="sm" className="mt-1 gap-1">
            {themes.map((item) => {
              const isSelected = item.id === activeThemeId
              return (
                <Button
                  key={item.id}
                  variant="ghost"
                  onPress={() => onSelectTheme(item.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={item.label}
                  testID={`theme-option-${item.id}`}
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
                  <View className="flex-1 flex-row items-center gap-3 pr-3">
                    <ThemeSwatchStrip theme={item} mode={resolvedMode} />
                    <View className="flex-1 gap-0.5">
                      <Typography variant="body-14-medium" color="text">
                        {item.label}
                      </Typography>
                      <Typography
                        variant="caption-12"
                        color="text-muted"
                        numberOfLines={2}
                      >
                        {item.description}
                      </Typography>
                    </View>
                  </View>
                  <RadioGroup.Indicator
                    selected={isSelected}
                    testID={`theme-radio-${item.id}`}
                  />
                </Button>
              )
            })}
          </Card>
        </SettingSection>
      </ScrollView>
    </View>
  )
}

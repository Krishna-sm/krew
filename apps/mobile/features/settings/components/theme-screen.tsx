import type { TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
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
  type ThemeMode,
  type ThemePreference,
} from "@krew/ui-shared/themes"
import { type ColorName, springs } from "@krew/ui-shared/tokens"
import * as React from "react"
import { ScrollView, View } from "react-native"
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { getThemeCopy } from "../lib/theme-copy"
import type { ThemeScreenProps } from "../types"
import { SettingSection } from "./setting-section"
import { ThemePreviewSheet } from "./theme-preview-sheet"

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
  mode: ThemeMode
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
          className="h-3.5 w-3.5 rounded-full border border-border"
          style={{ backgroundColor: theme.colors[token][mode] }}
        />
      ))}
    </View>
  )
}

function ThemeMiniPreview({
  theme,
  mode,
}: {
  theme: ThemeContract
  mode: ThemeMode
}) {
  const c = (name: ColorName) => theme.colors[name][mode]

  return (
    <View
      testID={`theme-mini-preview-${theme.id}`}
      style={{
        backgroundColor: c("bg"),
        borderColor: c("border"),
      }}
      className="w-full gap-2 overflow-hidden rounded-button border p-2.5"
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <View
            style={{ backgroundColor: theme.krewMark.background }}
            className="h-4 w-4 items-center justify-center rounded"
          >
            <View
              style={{ backgroundColor: theme.krewMark.dot }}
              className="h-1.5 w-1.5 rounded-full"
            />
          </View>
          <View
            style={{ backgroundColor: c("text") }}
            className="h-1.5 w-10 rounded-full"
          />
        </View>
        <View
          style={{ backgroundColor: c("brand-soft") }}
          className="h-2.5 w-7 rounded-full"
        />
      </View>

      <View
        style={{
          backgroundColor: c("surface"),
          borderColor: c("border"),
        }}
        className="gap-1.5 rounded-md border p-2"
      >
        <View className="flex-row items-center justify-between">
          <View
            style={{ backgroundColor: c("text") }}
            className="h-1.5 w-12 rounded-full"
          />
          <View
            style={{ backgroundColor: c("status-approved") }}
            className="h-1.5 w-4 rounded-full"
          />
        </View>
        <View
          style={{ backgroundColor: c("brand-soft") }}
          className="h-1.5 w-full overflow-hidden rounded-full"
        >
          <View
            style={{ backgroundColor: c("brand"), width: "70%" }}
            className="h-full rounded-full"
          />
        </View>
        <View
          style={{ backgroundColor: c("brand-strong") }}
          className="mt-0.5 h-3 w-11 rounded"
        />
      </View>

      <View
        style={{
          backgroundColor: c("surface"),
          borderColor: c("border"),
        }}
        className="flex-row items-center justify-around rounded-full border py-1"
      >
        <View
          style={{ backgroundColor: c("brand") }}
          className="h-1.5 w-4 rounded-full"
        />
        <View
          style={{ backgroundColor: c("text-muted") }}
          className="h-1.5 w-3 rounded-full opacity-50"
        />
        <View
          style={{ backgroundColor: c("text-muted") }}
          className="h-1.5 w-3 rounded-full opacity-50"
        />
      </View>
    </View>
  )
}

function ThemePresetCard({
  theme,
  mode,
  selected,
  onPress,
}: {
  theme: ThemeContract
  mode: ThemeMode
  selected: boolean
  onPress: () => void
}) {
  const { t } = useT()
  const reduceMotion = useReducedMotion()
  const scale = useSharedValue(1)
  const { label, description } = getThemeCopy(theme, t)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  React.useEffect(() => {
    if (reduceMotion || !selected) return
    scale.value = 0.96
    scale.value = withSpring(1, springs.bouncy)
  }, [reduceMotion, scale, selected])

  return (
    <Animated.View style={animatedStyle} className="min-w-[46%] flex-1">
      <Card
        padding="none"
        variant={selected ? "highlight" : "base"}
        testID={`theme-card-${theme.id}`}
        className="overflow-hidden"
      >
        <Button
          variant="ghost"
          onPress={onPress}
          accessibilityRole="radio"
          accessibilityState={{ checked: selected }}
          accessibilityLabel={label}
          testID={`theme-option-${theme.id}`}
          style={({ pressed }) => ({
            width: "100%",
            height: "auto",
            flexDirection: "column",
            alignItems: "stretch",
            justifyContent: "flex-start",
            borderRadius: 0,
            paddingHorizontal: 12,
            paddingVertical: 12,
            transform: [{ scale: pressed ? 0.98 : 1 }],
            backgroundColor: "transparent",
          })}
          className="w-full flex-col items-stretch gap-3"
        >
          <ThemeMiniPreview theme={theme} mode={mode} />

          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1 gap-1">
              <Typography variant="body-14-medium" color="text">
                {label}
              </Typography>
              <ThemeSwatchStrip theme={theme} mode={mode} />
              <Typography
                variant="caption-12"
                color="text-muted"
                numberOfLines={2}
              >
                {description}
              </Typography>
            </View>
            <RadioGroup.Indicator
              selected={selected}
              testID={`theme-radio-${theme.id}`}
            />
          </View>
        </Button>
      </Card>
    </Animated.View>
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
          <View
            testID="theme-palette-card"
            className="mt-1 flex-row flex-wrap gap-3"
          >
            {themes.map((item) => (
              <ThemePresetCard
                key={item.id}
                theme={item}
                mode={resolvedMode}
                selected={item.id === activeThemeId}
                onPress={() => handleRequestThemeSwitch(item.id)}
              />
            ))}
          </View>
        </SettingSection>
      </ScrollView>

      <ThemePreviewSheet
        theme={pendingTheme}
        initialMode={resolvedMode}
        onOpenChange={(open) => {
          if (!open) setPendingThemeId(null)
        }}
        onConfirmSwitch={(nextId) => {
          setPendingThemeId(null)
          onSelectTheme(nextId)
        }}
        testID="theme-switch-alert"
      />
    </View>
  )
}

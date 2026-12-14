import type { TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Icon, type IconName } from "@krew/ui-native/components/icon"
import { RadioGroup } from "@krew/ui-native/components/radio-group"
import { Typography } from "@krew/ui-native/components/typography"
import { useTheme } from "@krew/ui-native/theme"
import {
  createCustomThemeFromRgb,
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  DEFAULT_THEME_ID,
  type RgbColor,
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
  light: { icon: "Sun", labelKey: "common.theme.light" },
  dark: { icon: "Moon", labelKey: "common.theme.dark" },
  system: { icon: "Settings", labelKey: "common.theme.system" },
}

const ORDERED_PREFERENCES: readonly ThemePreference[] = [
  "light",
  "dark",
  "system",
].filter((pref): pref is ThemePreference =>
  THEME_PREFERENCES.includes(pref as ThemePreference)
)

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
          className="h-2.5 w-2.5 rounded-full border border-border"
          style={{ backgroundColor: theme.colors[token][mode] }}
        />
      ))}
    </View>
  )
}

function ModeSpecimenThumbnail({
  mode,
  theme,
  specimen,
}: {
  mode: ThemePreference
  theme: ThemeContract
  specimen: string
}) {
  if (mode === "system") {
    const light = theme.colors
    const dark = theme.colors
    return (
      <View
        style={{ borderColor: light.border.light }}
        className="h-16 w-full flex-row overflow-hidden rounded-button border"
      >
        <View
          style={{ backgroundColor: light.bg.light }}
          className="flex-1 justify-between p-2"
        >
          <View
            style={{ backgroundColor: light.brand.light }}
            className="h-2 w-2 rounded-full"
          />
          <View
            style={{
              backgroundColor: light.surface.light,
              borderColor: light.border.light,
            }}
            className="items-center justify-center rounded border py-0.5"
          >
            <Typography variant="caption-12-medium" color="text">
              {specimen.slice(0, 1)}
            </Typography>
          </View>
        </View>
        <View
          style={{
            backgroundColor: dark.bg.dark,
            borderLeftColor: dark.border.dark,
            borderLeftWidth: 1,
          }}
          className="flex-1 justify-between p-2"
        >
          <View
            style={{ backgroundColor: dark.brand.dark }}
            className="h-2 w-2 self-end rounded-full"
          />
          <View
            style={{
              backgroundColor: dark.surface.dark,
              borderColor: dark.border.dark,
            }}
            className="items-center justify-center rounded border py-0.5"
          >
            <Typography variant="caption-12-medium" color="surface">
              {specimen.slice(-1)}
            </Typography>
          </View>
        </View>
      </View>
    )
  }

  const resolved: ThemeMode = mode === "dark" ? "dark" : "light"
  const c = (name: ColorName) => theme.colors[name][resolved]

  return (
    <View
      style={{
        backgroundColor: c("bg"),
        borderColor: c("border"),
      }}
      className="h-16 w-full justify-between rounded-button border p-2"
    >
      <View className="flex-row items-center justify-between">
        <View
          style={{ backgroundColor: c("brand") }}
          className="h-2 w-2 rounded-full"
        />
        <View
          style={{ backgroundColor: c("brand-soft") }}
          className="h-1.5 w-6 rounded-full"
        />
      </View>
      <View
        style={{
          backgroundColor: c("surface"),
          borderColor: c("border"),
        }}
        className="flex-row items-center justify-between rounded border px-2 py-0.5"
      >
        <Typography
          variant="caption-12-medium"
          color={resolved === "dark" ? "surface" : "text"}
        >
          {specimen}
        </Typography>
        <View
          style={{ backgroundColor: c("brand-strong") }}
          className="h-2 w-4 rounded-full"
        />
      </View>
    </View>
  )
}

function DualToneThemeDisc({
  theme,
  mode,
  selected,
}: {
  theme: ThemeContract
  mode: ThemeMode
  selected: boolean
}) {
  const c = (name: ColorName) => theme.colors[name][mode]

  return (
    <View
      testID={`theme-mini-preview-${theme.id}`}
      style={{
        borderColor: selected ? c("brand") : c("border"),
        backgroundColor: c("brand"),
      }}
      className="relative h-11 w-11 items-center justify-center overflow-hidden rounded-full border"
    >
      <View
        style={{ backgroundColor: c("brand-soft") }}
        className="absolute right-0 bottom-0 left-0 h-1/2"
      />
      <View
        style={{ backgroundColor: c("brand-strong") }}
        className="absolute right-0 bottom-0 h-5 w-5 rounded-tl-full"
      />
      {selected ? (
        <View
          style={{ backgroundColor: c("surface") }}
          className="h-5 w-5 items-center justify-center rounded-full"
        >
          <Icon name="Check" size={12} color="brand-text" />
        </View>
      ) : theme.id === CUSTOM_THEME_ID ? (
        <View
          style={{ backgroundColor: c("surface") }}
          className="h-5 w-5 items-center justify-center rounded-full"
        >
          <Icon name="Sparkles" size={11} color="brand-text" />
        </View>
      ) : null}
    </View>
  )
}

function ThemePresetCard({
  theme,
  mode,
  selected,
  onPress,
  testIdId = theme.id,
  labelOverride,
  onDelete,
  deleteTestID,
}: {
  theme: ThemeContract
  mode: ThemeMode
  selected: boolean
  onPress: () => void
  testIdId?: string
  labelOverride?: string
  onDelete?: () => void
  deleteTestID?: string
}) {
  const { t } = useT()
  const reduceMotion = useReducedMotion()
  const scale = useSharedValue(1)
  const label = labelOverride ?? getThemeCopy(theme, t).label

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
        testID={`theme-card-${testIdId}`}
        className="flex-row items-center overflow-hidden"
      >
        <Button
          variant="ghost"
          onPress={onPress}
          accessibilityRole="radio"
          accessibilityState={{ checked: selected }}
          accessibilityLabel={label}
          testID={`theme-option-${testIdId}`}
          style={({ pressed }) => ({
            flex: 1,
            height: "auto",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderRadius: 0,
            paddingHorizontal: 12,
            paddingVertical: 14,
            transform: [{ scale: pressed ? 0.98 : 1 }],
            backgroundColor: "transparent",
          })}
          className="flex-1 flex-row items-center justify-between gap-2.5"
        >
          <View className="flex-1 flex-row items-center gap-3 pr-1">
            <DualToneThemeDisc theme={theme} mode={mode} selected={selected} />
            <View className="flex-1 gap-1.5">
              <Typography
                variant="body-14-medium"
                color="text"
                numberOfLines={1}
              >
                {label}
              </Typography>
              <ThemeSwatchStrip theme={theme} mode={mode} />
            </View>
          </View>
          <RadioGroup.Indicator
            selected={selected}
            testID={`theme-radio-${testIdId}`}
          />
        </Button>
        {onDelete ? (
          <Button
            variant="ghost"
            size="sm"
            onPress={onDelete}
            accessibilityLabel={t(
              "common.theme.customBuilder.deleteAriaLabel",
              {
                name: label,
              }
            )}
            testID={deleteTestID ?? `theme-custom-delete-${testIdId}`}
            className="mr-1 px-2"
          >
            <Icon name="Trash" size={16} color="text-muted" />
          </Button>
        ) : null}
      </Card>
    </Animated.View>
  )
}

const CUSTOM_PREFIX = "custom:"

export function ThemeScreen({
  themes,
  activeThemeId,
  activeCustomThemeId = null,
  savedCustomThemes = [],
  preference,
  resolvedMode,
  customRgb = DEFAULT_CUSTOM_RGB,
  onSelectTheme,
  onSelectSavedCustomTheme,
  onApplyCustomTheme,
  onDeleteCustomTheme,
  onSelectPreference,
  onBack,
  testID = "theme-screen",
}: ThemeScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const { colors: activeColors } = useTheme()
  const [pendingThemeId, setPendingThemeId] = React.useState<string | null>(
    null
  )

  const customPreviewTheme = React.useMemo(
    () => createCustomThemeFromRgb(customRgb),
    [customRgb]
  )

  const savedCustomCards = React.useMemo(
    () =>
      savedCustomThemes.map((record) => ({
        record,
        theme: createCustomThemeFromRgb({
          r: record.r,
          g: record.g,
          b: record.b,
        }),
      })),
    [savedCustomThemes]
  )

  const paletteThemes = React.useMemo(
    () => [...themes, customPreviewTheme],
    [themes, customPreviewTheme]
  )

  const activeSavedCustom = activeCustomThemeId
    ? (savedCustomCards.find((entry) => entry.record.id === activeCustomThemeId)
        ?.theme ?? customPreviewTheme)
    : customPreviewTheme

  const activeTheme =
    activeThemeId === CUSTOM_THEME_ID
      ? activeSavedCustom
      : (themes.find((item) => item.id === activeThemeId) ??
        themes.find((item) => item.id === DEFAULT_THEME_ID) ??
        themes[0])

  const selectedRadioValue =
    activeThemeId === CUSTOM_THEME_ID && activeCustomThemeId
      ? `${CUSTOM_PREFIX}${activeCustomThemeId}`
      : activeThemeId

  const isCustomPending = pendingThemeId === CUSTOM_THEME_ID
  const pendingSavedCustom = pendingThemeId?.startsWith(CUSTOM_PREFIX)
    ? (savedCustomCards.find(
        (entry) => `${CUSTOM_PREFIX}${entry.record.id}` === pendingThemeId
      ) ?? null)
    : null

  const pendingTheme = pendingSavedCustom
    ? pendingSavedCustom.theme
    : pendingThemeId && pendingThemeId !== CUSTOM_THEME_ID
      ? (themes.find((item) => item.id === pendingThemeId) ?? null)
      : null

  const handleRequestThemeSwitch = (nextId: string) => {
    if (nextId === CUSTOM_THEME_ID) {
      setPendingThemeId(CUSTOM_THEME_ID)
      return
    }
    if (nextId === selectedRadioValue) return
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
          <View className="mt-1 flex-row gap-2.5">
            {ORDERED_PREFERENCES.map((item) => {
              const isSelected = preference === item
              const meta = MODE_META[item]
              return (
                <Card
                  key={item}
                  padding="none"
                  variant={isSelected ? "highlight" : "base"}
                  className="flex-1 overflow-hidden"
                  style={
                    isSelected
                      ? { borderColor: activeColors.brand, borderWidth: 1.5 }
                      : undefined
                  }
                >
                  <Button
                    variant="ghost"
                    onPress={() => onSelectPreference(item)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={t(meta.labelKey)}
                    testID={`theme-mode-${item}`}
                    style={({ pressed }) => ({
                      width: "100%",
                      height: "auto",
                      flexDirection: "column",
                      alignItems: "stretch",
                      paddingHorizontal: 8,
                      paddingVertical: 8,
                      borderRadius: 0,
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                      backgroundColor: "transparent",
                    })}
                    className="w-full flex-col gap-2"
                  >
                    {activeTheme ? (
                      <ModeSpecimenThumbnail
                        mode={item}
                        theme={activeTheme}
                        specimen={t("common.theme.preview.specimen")}
                      />
                    ) : null}
                    <View className="flex-row items-center justify-center gap-1 pb-0.5">
                      <Icon
                        name={meta.icon}
                        size={13}
                        color={isSelected ? "brand-text" : "text-muted"}
                      />
                      <Typography
                        variant="caption-12-medium"
                        color={isSelected ? "text" : "text-muted"}
                        numberOfLines={1}
                      >
                        {t(meta.labelKey)}
                      </Typography>
                    </View>
                  </Button>
                </Card>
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
            {paletteThemes.map((item) => (
              <ThemePresetCard
                key={item.id}
                theme={item}
                mode={resolvedMode}
                selected={
                  item.id === CUSTOM_THEME_ID
                    ? activeThemeId === CUSTOM_THEME_ID && !activeCustomThemeId
                    : item.id === activeThemeId
                }
                onPress={() => handleRequestThemeSwitch(item.id)}
              />
            ))}
          </View>
        </SettingSection>

        {savedCustomCards.length > 0 ? (
          <SettingSection
            title={t("common.theme.customBuilder.savedLabel")}
            testID="theme-saved-custom-section"
          >
            <View className="mt-1 flex-row flex-wrap gap-3">
              {savedCustomCards.map(({ record, theme }) => (
                <ThemePresetCard
                  key={record.id}
                  theme={theme}
                  testIdId={`custom-${record.id}`}
                  labelOverride={record.name}
                  mode={resolvedMode}
                  selected={
                    activeThemeId === CUSTOM_THEME_ID &&
                    activeCustomThemeId === record.id
                  }
                  onPress={() =>
                    handleRequestThemeSwitch(`${CUSTOM_PREFIX}${record.id}`)
                  }
                  onDelete={
                    onDeleteCustomTheme
                      ? () => onDeleteCustomTheme(record.id)
                      : undefined
                  }
                  deleteTestID={`theme-custom-delete-${record.id}`}
                />
              ))}
            </View>
          </SettingSection>
        ) : null}

        {activeTheme ? (
          <SettingSection
            title={t("common.theme.preview.badge")}
            testID="theme-live-stage-section"
          >
            <Card padding="lg" className="mt-1 gap-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2.5">
                  <View
                    style={{ backgroundColor: activeTheme.krewMark.background }}
                    className="h-9 w-9 items-center justify-center rounded-button"
                  >
                    <View
                      style={{ backgroundColor: activeTheme.krewMark.dot }}
                      className="h-2.5 w-2.5 rounded-full"
                    />
                  </View>
                  <View>
                    <Typography variant="body-14-medium" color="text">
                      {t("common.theme.preview.greeting")}
                    </Typography>
                    <Typography variant="caption-12" color="text-muted">
                      {getThemeCopy(activeTheme, t).label}
                    </Typography>
                  </View>
                </View>
                <Badge
                  variant="success"
                  label={t("common.theme.preview.active")}
                />
              </View>

              <View className="flex-row items-end justify-between">
                <View className="gap-0.5">
                  <Typography variant="heading-20" color="brand-text">
                    {t("common.theme.preview.workedHours")}
                  </Typography>
                  <Typography variant="caption-12" color="text-muted">
                    {t("common.theme.preview.punchInTime")}
                  </Typography>
                </View>
                <View className="rounded-chip bg-brand-strong px-3 py-1.5">
                  <Typography variant="caption-12-medium" color="surface">
                    {t("common.actions.punchIn")}
                  </Typography>
                </View>
              </View>

              <View className="h-2 w-full overflow-hidden rounded-full bg-brand-soft">
                <View
                  style={{ width: "74%" }}
                  className="h-full rounded-full bg-brand"
                />
              </View>
            </Card>
          </SettingSection>
        ) : null}
      </ScrollView>

      <ThemePreviewSheet
        theme={pendingTheme}
        isCustomMode={isCustomPending}
        customRgb={customRgb}
        customTitleOverride={pendingSavedCustom?.record.name}
        savedCustomCount={savedCustomThemes.length}
        initialMode={resolvedMode}
        onOpenChange={(open) => {
          if (!open) setPendingThemeId(null)
        }}
        onConfirmSwitch={(nextId) => {
          const targetCustomId = pendingSavedCustom?.record.id
          setPendingThemeId(null)
          if (targetCustomId) {
            onSelectSavedCustomTheme?.(targetCustomId)
            return
          }
          onSelectTheme(nextId)
        }}
        onConfirmCustomTheme={(input) => {
          setPendingThemeId(null)
          onApplyCustomTheme?.(input)
        }}
        testID="theme-switch-alert"
      />
    </View>
  )
}

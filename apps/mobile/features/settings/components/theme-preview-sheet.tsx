import {
  type CreateCustomThemeInput,
  CUSTOM_THEME_NAME_MAX_LENGTH,
} from "@krew/contracts-theme"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Icon, type IconName } from "@krew/ui-native/components/icon"
import { InputGroup } from "@krew/ui-native/components/input"
import { Typography } from "@krew/ui-native/components/typography"
import { ThemeProvider } from "@krew/ui-native/theme"
import {
  clampRgbChannel,
  createCustomThemeFromRgb,
  CUSTOM_THEME_TONES,
  type CustomThemeTone,
  DEFAULT_CUSTOM_RGB,
  generateRgbFromPreference,
  type RgbColor,
  rgbToHex,
  THEME_MODES,
  type ThemeContract,
  type ThemeMode,
  toNativeRgbVarMap,
} from "@krew/ui-shared/themes"
import { type ColorName, springs } from "@krew/ui-shared/tokens"
import { vars } from "nativewind"
import * as React from "react"
import { Modal, ScrollView, View } from "react-native"
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { getThemeCopy } from "../lib/theme-copy"

export interface ThemePreviewSheetProps {
  readonly theme: ThemeContract | null
  readonly isCustomMode?: boolean
  readonly customRgb?: RgbColor
  readonly customTitleOverride?: string
  readonly savedCustomCount?: number
  readonly initialMode: ThemeMode
  readonly onOpenChange: (open: boolean) => void
  readonly onConfirmSwitch: (themeId: string) => void
  readonly onConfirmCustomTheme?: (input: CreateCustomThemeInput) => void
  readonly testID?: string
}

type PreviewTabKey = "home" | "leaves" | "settings"
type RgbChannel = keyof RgbColor

const PREVIEW_TABS: readonly {
  readonly key: PreviewTabKey
  readonly icon: IconName
  readonly labelKey:
    | "common.theme.preview.tabHome"
    | "common.theme.preview.tabLeaves"
    | "common.theme.preview.tabSettings"
}[] = [
  { key: "home", icon: "House", labelKey: "common.theme.preview.tabHome" },
  {
    key: "leaves",
    icon: "Plane",
    labelKey: "common.theme.preview.tabLeaves",
  },
  {
    key: "settings",
    icon: "Settings",
    labelKey: "common.theme.preview.tabSettings",
  },
]

const MODE_BUTTONS: Record<
  ThemeMode,
  {
    readonly icon: IconName
    readonly labelKey: "common.theme.light" | "common.theme.dark"
  }
> = {
  light: { icon: "Sun", labelKey: "common.theme.light" },
  dark: { icon: "Moon", labelKey: "common.theme.dark" },
}

const TONE_LABELS: Record<
  CustomThemeTone,
  | "common.theme.customBuilder.tones.balanced"
  | "common.theme.customBuilder.tones.warm"
  | "common.theme.customBuilder.tones.cool"
  | "common.theme.customBuilder.tones.vibrant"
> = {
  balanced: "common.theme.customBuilder.tones.balanced",
  warm: "common.theme.customBuilder.tones.warm",
  cool: "common.theme.customBuilder.tones.cool",
  vibrant: "common.theme.customBuilder.tones.vibrant",
}

const RGB_CHANNELS: readonly {
  readonly key: RgbChannel
  readonly prefixKey:
    | "common.theme.customBuilder.red"
    | "common.theme.customBuilder.green"
    | "common.theme.customBuilder.blue"
  readonly labelKey:
    | "common.theme.customBuilder.redLabel"
    | "common.theme.customBuilder.greenLabel"
    | "common.theme.customBuilder.blueLabel"
}[] = [
  {
    key: "r",
    prefixKey: "common.theme.customBuilder.red",
    labelKey: "common.theme.customBuilder.redLabel",
  },
  {
    key: "g",
    prefixKey: "common.theme.customBuilder.green",
    labelKey: "common.theme.customBuilder.greenLabel",
  },
  {
    key: "b",
    prefixKey: "common.theme.customBuilder.blue",
    labelKey: "common.theme.customBuilder.blueLabel",
  },
]

export function ThemePreviewSheet({
  theme,
  isCustomMode = false,
  customRgb = DEFAULT_CUSTOM_RGB,
  customTitleOverride,
  savedCustomCount = 0,
  initialMode,
  onOpenChange,
  onConfirmSwitch,
  onConfirmCustomTheme,
  testID = "theme-switch-alert",
}: ThemePreviewSheetProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const reduceMotion = useReducedMotion()
  const [previewMode, setPreviewMode] = React.useState<ThemeMode>(initialMode)
  const [activeTab, setActiveTab] = React.useState<PreviewTabKey>("home")
  const [draftRgb, setDraftRgb] = React.useState<RgbColor>(customRgb)
  const [draftName, setDraftName] = React.useState(
    `Custom ${savedCustomCount + 1}`
  )
  const [nameError, setNameError] = React.useState(false)
  const [tone, setTone] = React.useState<CustomThemeTone>("balanced")

  const stageScale = useSharedValue(1)
  const stageOpacity = useSharedValue(1)

  const isOpen = isCustomMode || Boolean(theme)

  React.useEffect(() => {
    if (isOpen) {
      setPreviewMode(initialMode)
      setActiveTab("home")
      setDraftRgb(customRgb)
      setDraftName(`Custom ${savedCustomCount + 1}`)
      setNameError(false)
    }
  }, [isOpen, initialMode, customRgb, savedCustomCount])

  const effectiveTheme = React.useMemo(
    () => (isCustomMode ? createCustomThemeFromRgb(draftRgb) : theme),
    [isCustomMode, draftRgb, theme]
  )

  const triggerStagePulse = React.useCallback(() => {
    if (reduceMotion) return
    stageScale.value = 0.98
    stageOpacity.value = 0.88
    stageScale.value = withSpring(1, springs.quick)
    stageOpacity.value = withTiming(1, { duration: 160 })
  }, [reduceMotion, stageOpacity, stageScale])

  const stageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: stageScale.value }],
    opacity: stageOpacity.value,
  }))

  const previewVars = React.useMemo(
    () =>
      effectiveTheme
        ? vars(toNativeRgbVarMap(effectiveTheme, previewMode))
        : undefined,
    [effectiveTheme, previewMode]
  )

  const themeLabel =
    customTitleOverride ??
    (effectiveTheme ? getThemeCopy(effectiveTheme, t).label : "")
  const c = (token: ColorName) =>
    effectiveTheme ? effectiveTheme.colors[token][previewMode] : undefined

  const handleSelectPreviewMode = (nextMode: ThemeMode) => {
    if (nextMode === previewMode) return
    setPreviewMode(nextMode)
    triggerStagePulse()
  }

  const handleSelectPreviewTab = (nextTab: PreviewTabKey) => {
    if (nextTab === activeTab) return
    setActiveTab(nextTab)
    triggerStagePulse()
  }

  const handleToneSelect = (nextTone: CustomThemeTone) => {
    setTone(nextTone)
    setDraftRgb(generateRgbFromPreference(nextTone))
    triggerStagePulse()
  }

  const handleGenerate = () => {
    setDraftRgb(generateRgbFromPreference(tone))
    triggerStagePulse()
  }

  const handleChannelChange = (channel: RgbChannel, rawText: string) => {
    const cleaned = rawText.replace(/[^0-9]/g, "")
    const parsed = cleaned === "" ? 0 : Number(cleaned)
    const clamped = clampRgbChannel(parsed, draftRgb[channel])
    setDraftRgb((prev) => ({ ...prev, [channel]: clamped }))
  }

  const handleConfirm = () => {
    if (!effectiveTheme) return
    if (isCustomMode) {
      const trimmedName = draftName.trim()
      if (!trimmedName) {
        setNameError(true)
        return
      }
      onOpenChange(false)
      onConfirmCustomTheme?.({
        name: trimmedName,
        r: draftRgb.r,
        g: draftRgb.g,
        b: draftRgb.b,
        tone,
      })
      return
    }
    onOpenChange(false)
    onConfirmSwitch(effectiveTheme.id)
  }

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => onOpenChange(false)}
    >
      {effectiveTheme ? (
        <ThemeProvider theme={effectiveTheme} mode={previewMode}>
          <View
            testID={testID}
            style={[previewVars, { backgroundColor: c("bg") }]}
            className="flex-1"
          >
            <View
              style={{ paddingTop: Math.max(insets.top, 12) + 6 }}
              className="flex-row items-center justify-between px-5 pb-3"
            >
              <Button
                variant="ghost"
                size="sm"
                onPress={() => onOpenChange(false)}
                accessibilityRole="link"
                accessibilityLabel={t("common.actions.close")}
                testID="theme-preview-close"
                style={{
                  backgroundColor: c("surface"),
                  borderColor: c("border"),
                  borderWidth: 1,
                }}
                className="h-10 w-10 rounded-full p-0"
              >
                <Icon name="X" size={18} color="text" />
              </Button>

              <View className="items-center">
                <Typography variant="subhead-16" color="text">
                  {themeLabel}
                </Typography>
                <Typography variant="caption-12" color="text-muted">
                  {t("common.theme.preview.badge")}
                </Typography>
              </View>

              <View
                style={{
                  backgroundColor: c("surface"),
                  borderColor: c("border"),
                }}
                className="flex-row items-center rounded-full border p-1"
              >
                {THEME_MODES.map((modeOption) => {
                  const isSelected = previewMode === modeOption
                  const meta = MODE_BUTTONS[modeOption]
                  return (
                    <Button
                      key={modeOption}
                      variant="ghost"
                      size="sm"
                      onPress={() => handleSelectPreviewMode(modeOption)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={t(meta.labelKey)}
                      testID={`theme-preview-mode-${modeOption}`}
                      style={{
                        backgroundColor: isSelected
                          ? c("brand-soft")
                          : "transparent",
                      }}
                      className="h-8 w-8 rounded-full p-0"
                    >
                      <Icon
                        name={meta.icon}
                        size={15}
                        color={isSelected ? "brand-text" : "text-muted"}
                      />
                    </Button>
                  )
                })}
              </View>
            </View>

            <ScrollView
              className="flex-1"
              contentContainerStyle={{
                flexGrow: 1,
                paddingHorizontal: 20,
                paddingTop: 12,
                paddingBottom: 20,
                gap: 16,
              }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {isCustomMode ? (
                <Card
                  padding="md"
                  testID="theme-custom-builder"
                  style={{
                    backgroundColor: c("surface"),
                    borderColor: c("border"),
                  }}
                  className="gap-3.5"
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2.5">
                      <View
                        testID="theme-custom-hex-swatch"
                        style={{
                          backgroundColor: rgbToHex(draftRgb),
                          borderColor: c("border"),
                        }}
                        className="h-8 w-8 rounded-button border"
                      />
                      <View>
                        <Typography variant="body-14-medium" color="text">
                          {t("common.theme.customBuilder.title")}
                        </Typography>
                        <Typography variant="caption-12" color="text-muted">
                          {rgbToHex(draftRgb).toUpperCase()}
                        </Typography>
                      </View>
                    </View>
                    <Button
                      variant="secondary"
                      size="sm"
                      onPress={handleGenerate}
                      accessibilityLabel={t("common.actions.generate")}
                      testID="theme-custom-generate"
                      className="gap-1.5"
                    >
                      <Icon name="Sparkles" size={14} color="brand-text" />
                      <Typography variant="caption-12-medium" color="text">
                        {t("common.actions.generate")}
                      </Typography>
                    </Button>
                  </View>

                  <View className="gap-1.5">
                    <Typography variant="caption-12-medium" color="text-muted">
                      {t("common.theme.customBuilder.nameLabel")}
                    </Typography>
                    <InputGroup invalid={nameError}>
                      <InputGroup.Input
                        maxLength={CUSTOM_THEME_NAME_MAX_LENGTH}
                        accessibilityLabel={t(
                          "common.theme.customBuilder.nameLabel"
                        )}
                        placeholder={t(
                          "common.theme.customBuilder.namePlaceholder"
                        )}
                        testID="theme-custom-input-name"
                        value={draftName}
                        onChangeText={(text) => {
                          setDraftName(text)
                          if (nameError) setNameError(false)
                        }}
                      />
                    </InputGroup>
                    {nameError ? (
                      <Typography variant="caption-12" color="status-rejected">
                        {t("common.theme.customBuilder.nameRequired")}
                      </Typography>
                    ) : null}
                  </View>

                  <View className="flex-row flex-wrap gap-1.5">
                    {CUSTOM_THEME_TONES.map((toneOption) => {
                      const isSelected = tone === toneOption
                      return (
                        <Button
                          key={toneOption}
                          variant={isSelected ? "secondary" : "ghost"}
                          size="sm"
                          onPress={() => handleToneSelect(toneOption)}
                          accessibilityRole="tab"
                          accessibilityState={{ selected: isSelected }}
                          accessibilityLabel={t(TONE_LABELS[toneOption])}
                          testID={`theme-custom-tone-${toneOption}`}
                          style={
                            isSelected
                              ? {
                                  backgroundColor: c("brand-soft"),
                                  borderColor: c("brand"),
                                }
                              : undefined
                          }
                          className="flex-1"
                        >
                          <Typography
                            variant="caption-12-medium"
                            color={isSelected ? "brand-text" : "text-muted"}
                            numberOfLines={1}
                          >
                            {t(TONE_LABELS[toneOption])}
                          </Typography>
                        </Button>
                      )
                    })}
                  </View>

                  <View className="flex-row gap-2">
                    {RGB_CHANNELS.map((channel) => (
                      <View key={channel.key} className="flex-1">
                        <InputGroup>
                          <InputGroup.Prefix>
                            <Typography
                              variant="caption-12-medium"
                              color="text-muted"
                            >
                              {t(channel.prefixKey)}
                            </Typography>
                          </InputGroup.Prefix>
                          <InputGroup.Input
                            keyboardType="number-pad"
                            maxLength={3}
                            accessibilityLabel={t(channel.labelKey)}
                            testID={`theme-custom-input-${channel.key}`}
                            value={String(draftRgb[channel.key])}
                            onChangeText={(text) =>
                              handleChannelChange(channel.key, text)
                            }
                          />
                        </InputGroup>
                      </View>
                    ))}
                  </View>
                </Card>
              ) : null}

              <Animated.View style={stageAnimatedStyle} className="flex-1">
                <View
                  testID="theme-preview-stage"
                  className="flex-1 justify-between gap-6"
                >
                  <View className="gap-5">
                    <View className="flex-row items-center justify-between pt-1">
                      <View className="flex-row items-center gap-3">
                        <View
                          style={{
                            backgroundColor: effectiveTheme.krewMark.background,
                          }}
                          className="h-11 w-11 items-center justify-center rounded-button"
                        >
                          <View
                            style={{
                              backgroundColor: effectiveTheme.krewMark.dot,
                            }}
                            className="h-3.5 w-3.5 rounded-full"
                          />
                        </View>
                        <View className="gap-0.5">
                          <Typography variant="heading-20" color="text">
                            {t("common.theme.preview.greeting")}
                          </Typography>
                          <Typography variant="caption-12" color="text-muted">
                            {t("common.theme.preview.attendanceTitle")}
                          </Typography>
                        </View>
                      </View>
                      <View
                        style={{
                          backgroundColor: c("surface"),
                          borderColor: c("border"),
                        }}
                        className="h-10 w-10 items-center justify-center rounded-full border"
                      >
                        <Icon name="Bell" size={18} color="text" />
                      </View>
                    </View>

                    {activeTab === "home" ? (
                      <View className="gap-4">
                        <Card
                          padding="lg"
                          style={{
                            backgroundColor: c("surface"),
                            borderColor: c("border"),
                          }}
                          className="gap-4"
                        >
                          <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center gap-2">
                              <Icon
                                name="CalendarCheck"
                                size={18}
                                color="brand-text"
                              />
                              <Typography variant="body-14-medium" color="text">
                                {t("common.theme.preview.attendanceTitle")}
                              </Typography>
                            </View>
                            <Badge
                              variant="success"
                              label={t("common.theme.preview.active")}
                            />
                          </View>

                          <View className="flex-row items-end justify-between">
                            <View className="gap-1">
                              <Typography
                                variant="display-28"
                                color="brand-text"
                              >
                                {t("common.theme.preview.workedHours")}
                              </Typography>
                              <Typography
                                variant="caption-12"
                                color="text-muted"
                              >
                                {t("common.theme.preview.punchInTime")}
                              </Typography>
                            </View>
                            <View
                              style={{ backgroundColor: c("brand-strong") }}
                              className="flex-row items-center gap-1.5 rounded-chip px-3.5 py-2"
                            >
                              <Icon name="Clock" size={14} color="surface" />
                              <Typography
                                variant="caption-12-medium"
                                color="surface"
                              >
                                {t("common.actions.punchIn")}
                              </Typography>
                            </View>
                          </View>

                          <View
                            style={{ backgroundColor: c("brand-soft") }}
                            className="h-2.5 w-full overflow-hidden rounded-full"
                          >
                            <View
                              style={{
                                backgroundColor: c("brand"),
                                width: "74%",
                              }}
                              className="h-full rounded-full"
                            />
                          </View>
                        </Card>

                        <Card
                          padding="md"
                          style={{
                            backgroundColor: c("surface"),
                            borderColor: c("border"),
                          }}
                          className="flex-row items-center justify-between"
                        >
                          <View className="flex-row items-center gap-3">
                            <View
                              style={{ backgroundColor: c("brand-soft") }}
                              className="h-10 w-10 items-center justify-center rounded-button"
                            >
                              <Icon name="Plane" size={18} color="brand-text" />
                            </View>
                            <View>
                              <Typography variant="body-14-medium" color="text">
                                {t("common.theme.preview.leaveTitle")}
                              </Typography>
                              <Typography
                                variant="caption-12"
                                color="text-muted"
                              >
                                {t("common.theme.preview.leaveBalance")}
                              </Typography>
                            </View>
                          </View>
                          <Badge
                            variant="success"
                            label={t("common.theme.preview.leaveStatus")}
                          />
                        </Card>
                      </View>
                    ) : null}

                    {activeTab === "leaves" ? (
                      <View className="gap-4">
                        <Card
                          padding="lg"
                          style={{
                            backgroundColor: c("surface"),
                            borderColor: c("border"),
                          }}
                          className="gap-3.5"
                        >
                          <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center gap-2.5">
                              <View
                                style={{ backgroundColor: c("brand-soft") }}
                                className="h-10 w-10 items-center justify-center rounded-button"
                              >
                                <Icon
                                  name="Plane"
                                  size={18}
                                  color="brand-text"
                                />
                              </View>
                              <View>
                                <Typography variant="subhead-16" color="text">
                                  {t("common.theme.preview.leaveTitle")}
                                </Typography>
                                <Typography
                                  variant="caption-12"
                                  color="text-muted"
                                >
                                  {t("common.theme.preview.leaveBalance")}
                                </Typography>
                              </View>
                            </View>
                            <Badge
                              variant="success"
                              label={t("common.theme.preview.leaveStatus")}
                            />
                          </View>
                          <View
                            style={{ backgroundColor: c("brand-soft") }}
                            className="h-2.5 w-full overflow-hidden rounded-full"
                          >
                            <View
                              style={{
                                backgroundColor: c("brand"),
                                width: "40%",
                              }}
                              className="h-full rounded-full"
                            />
                          </View>
                        </Card>
                      </View>
                    ) : null}

                    {activeTab === "settings" ? (
                      <Card
                        padding="none"
                        style={{
                          backgroundColor: c("surface"),
                          borderColor: c("border"),
                        }}
                        className="overflow-hidden"
                      >
                        <View className="flex-row items-center justify-between px-4 py-3.5">
                          <View className="flex-row items-center gap-3">
                            <View
                              style={{ backgroundColor: c("brand-soft") }}
                              className="h-9 w-9 items-center justify-center rounded-button"
                            >
                              <Icon
                                name="Palette"
                                size={17}
                                color="brand-text"
                              />
                            </View>
                            <Typography variant="body-14-medium" color="text">
                              {t("common.theme.title")}
                            </Typography>
                          </View>
                          <Typography
                            variant="caption-12-medium"
                            color="brand-text"
                          >
                            {themeLabel}
                          </Typography>
                        </View>
                        <View
                          style={{ backgroundColor: c("border") }}
                          className="h-px"
                        />
                        <View className="flex-row items-center justify-between px-4 py-3.5">
                          <View className="flex-row items-center gap-3">
                            <View
                              style={{ backgroundColor: c("brand-soft") }}
                              className="h-9 w-9 items-center justify-center rounded-button"
                            >
                              <Icon name="Bell" size={17} color="brand-text" />
                            </View>
                            <Typography variant="body-14-medium" color="text">
                              {t("common.settings.notifications")}
                            </Typography>
                          </View>
                          <Badge
                            variant="success"
                            label={t("common.theme.preview.active")}
                          />
                        </View>
                      </Card>
                    ) : null}
                  </View>

                  <View
                    testID="theme-preview-tabbar"
                    style={{
                      backgroundColor: c("surface"),
                      borderColor: c("border"),
                    }}
                    className="flex-row items-center justify-between rounded-chip border p-1.5"
                  >
                    {PREVIEW_TABS.map((tab) => {
                      const isTabActive = activeTab === tab.key
                      return (
                        <Button
                          key={tab.key}
                          variant="ghost"
                          size="sm"
                          onPress={() => handleSelectPreviewTab(tab.key)}
                          accessibilityRole="tab"
                          accessibilityState={{ selected: isTabActive }}
                          accessibilityLabel={t(tab.labelKey)}
                          testID={`theme-preview-tab-${tab.key}`}
                          style={{
                            backgroundColor: isTabActive
                              ? c("brand-soft")
                              : "transparent",
                          }}
                          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-chip"
                        >
                          <Icon
                            name={tab.icon}
                            size={15}
                            color={isTabActive ? "brand-text" : "text-muted"}
                          />
                          <Typography
                            variant="caption-12-medium"
                            color={isTabActive ? "brand-text" : "text-muted"}
                          >
                            {t(tab.labelKey)}
                          </Typography>
                        </Button>
                      )
                    })}
                  </View>
                </View>
              </Animated.View>
            </ScrollView>

            <View
              style={{
                backgroundColor: c("surface"),
                borderColor: c("border"),
                paddingBottom: Math.max(insets.bottom, 16),
              }}
              className="gap-3 rounded-t-sheet border-t px-5 pt-4"
            >
              <Typography
                variant="caption-12"
                color="text-muted"
                className="text-center"
              >
                {isCustomMode
                  ? t("common.theme.customBuilder.subtitle")
                  : t("common.theme.switchConfirmDescription", {
                      theme: themeLabel,
                    })}
              </Typography>
              <View className="flex-row gap-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onPress={() => onOpenChange(false)}
                  testID="theme-switch-cancel"
                >
                  {t("common.actions.cancel")}
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onPress={handleConfirm}
                  testID="theme-switch-confirm"
                >
                  {isCustomMode
                    ? t("common.actions.save")
                    : t("common.actions.switch")}
                </Button>
              </View>
            </View>
          </View>
        </ThemeProvider>
      ) : null}
    </Modal>
  )
}

import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Icon, type IconName } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { ThemeProvider } from "@krew/ui-native/theme"
import {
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
  readonly initialMode: ThemeMode
  readonly onOpenChange: (open: boolean) => void
  readonly onConfirmSwitch: (themeId: string) => void
  readonly testID?: string
}

type PreviewTabKey = "home" | "leaves" | "settings"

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

export function ThemePreviewSheet({
  theme,
  initialMode,
  onOpenChange,
  onConfirmSwitch,
  testID = "theme-switch-alert",
}: ThemePreviewSheetProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const reduceMotion = useReducedMotion()
  const [previewMode, setPreviewMode] = React.useState<ThemeMode>(initialMode)
  const [activeTab, setActiveTab] = React.useState<PreviewTabKey>("home")

  const stageScale = useSharedValue(1)
  const stageOpacity = useSharedValue(1)

  React.useEffect(() => {
    if (theme) {
      setPreviewMode(initialMode)
      setActiveTab("home")
    }
  }, [theme, initialMode])

  const triggerStagePulse = React.useCallback(() => {
    if (reduceMotion) return
    stageScale.value = 0.97
    stageOpacity.value = 0.85
    stageScale.value = withSpring(1, springs.quick)
    stageOpacity.value = withTiming(1, { duration: 180 })
  }, [reduceMotion, stageOpacity, stageScale])

  const stageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: stageScale.value }],
    opacity: stageOpacity.value,
  }))

  const previewVars = React.useMemo(
    () => (theme ? vars(toNativeRgbVarMap(theme, previewMode)) : undefined),
    [theme, previewMode]
  )

  const themeLabel = theme ? getThemeCopy(theme, t).label : ""
  const c = (token: ColorName) =>
    theme ? theme.colors[token][previewMode] : undefined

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

  const handleConfirm = () => {
    if (!theme) return
    const targetId = theme.id
    onOpenChange(false)
    onConfirmSwitch(targetId)
  }

  return (
    <Modal
      visible={Boolean(theme)}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => onOpenChange(false)}
    >
      {theme ? (
        <ThemeProvider theme={theme} mode={previewMode}>
          <View
            testID={testID}
            style={[previewVars, { backgroundColor: c("bg") }]}
            className="flex-1"
          >
            <Header
              topInset={insets.top}
              background="none"
              style={{
                backgroundColor: c("surface"),
                borderBottomWidth: 1,
                borderBottomColor: c("border"),
              }}
            >
              <Header.BackButton
                onPress={() => onOpenChange(false)}
                accessibilityLabel={t("common.actions.close")}
                testID="theme-preview-close"
              />
              <Header.Content>
                <Header.Title
                  alignment="center"
                  subtitle={t("common.theme.preview.badge")}
                >
                  {themeLabel}
                </Header.Title>
              </Header.Content>
              <View className="h-10 w-10" />
            </Header>

            <ScrollView
              className="flex-1"
              contentContainerStyle={{
                flexGrow: 1,
                paddingHorizontal: 20,
                paddingTop: 16,
                paddingBottom: 24,
                gap: 16,
              }}
              showsVerticalScrollIndicator={false}
            >
              <Typography
                variant="body-14"
                color="text-muted"
                className="text-center"
              >
                {t("common.theme.switchConfirmDescription", {
                  theme: themeLabel,
                })}
              </Typography>

              <View className="flex-row gap-2">
                {THEME_MODES.map((modeOption) => {
                  const isSelected = previewMode === modeOption
                  const meta = MODE_BUTTONS[modeOption]
                  return (
                    <Button
                      key={modeOption}
                      variant={isSelected ? "secondary" : "ghost"}
                      size="sm"
                      onPress={() => handleSelectPreviewMode(modeOption)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={t(meta.labelKey)}
                      testID={`theme-preview-mode-${modeOption}`}
                      className="flex-1 gap-1.5"
                    >
                      <Icon
                        name={meta.icon}
                        size={15}
                        color={isSelected ? "brand-text" : "text-muted"}
                      />
                      <Typography
                        variant="caption-12-medium"
                        color={isSelected ? "brand-text" : "text-muted"}
                      >
                        {t(meta.labelKey)}
                      </Typography>
                    </Button>
                  )
                })}
              </View>

              <Animated.View style={stageAnimatedStyle} className="flex-1">
                <View
                  testID="theme-preview-stage"
                  style={{
                    backgroundColor: c("bg"),
                    borderColor: c("border"),
                  }}
                  className="flex-1 justify-between gap-4 rounded-sheet border p-4"
                >
                  <View className="gap-4">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center gap-3">
                        <View
                          style={{ backgroundColor: theme.krewMark.background }}
                          className="h-10 w-10 items-center justify-center rounded-button"
                        >
                          <View
                            style={{ backgroundColor: theme.krewMark.dot }}
                            className="h-3 w-3 rounded-full"
                          />
                        </View>
                        <View>
                          <Typography variant="subhead-16" color="text">
                            {t("common.theme.preview.greeting")}
                          </Typography>
                          <Typography variant="caption-12" color="text-muted">
                            {themeLabel}
                          </Typography>
                        </View>
                      </View>
                      <View
                        style={{
                          backgroundColor: c("surface"),
                          borderColor: c("border"),
                        }}
                        className="h-9 w-9 items-center justify-center rounded-full border"
                      >
                        <Icon name="Bell" size={17} color="text" />
                      </View>
                    </View>

                    <Card
                      padding="md"
                      style={{
                        backgroundColor: c("surface"),
                        borderColor:
                          activeTab === "home" ? c("brand") : c("border"),
                      }}
                      className="gap-3.5"
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-2">
                          <Icon
                            name="CalendarCheck"
                            size={17}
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

                      <View className="flex-row items-center justify-between">
                        <View>
                          <Typography variant="caption-12" color="text-muted">
                            {t("common.theme.preview.punchInTime")}
                          </Typography>
                          <Typography variant="heading-20" color="text">
                            {t("common.theme.preview.workedHours")}
                          </Typography>
                        </View>
                        <View
                          style={{ backgroundColor: c("brand-strong") }}
                          className="rounded-button px-3.5 py-2"
                        >
                          <Icon name="Clock" size={18} color="surface" />
                        </View>
                      </View>

                      <View
                        style={{ backgroundColor: c("brand-soft") }}
                        className="h-2.5 w-full overflow-hidden rounded-full"
                      >
                        <View
                          style={{ backgroundColor: c("brand"), width: "74%" }}
                          className="h-full rounded-full"
                        />
                      </View>
                    </Card>

                    <Card
                      padding="md"
                      style={{
                        backgroundColor: c("surface"),
                        borderColor:
                          activeTab === "leaves" ? c("brand") : c("border"),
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
                          <Typography variant="caption-12" color="text-muted">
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
              className="flex-row gap-3 border-t px-5 pt-3.5"
            >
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
                {t("common.actions.switch")}
              </Button>
            </View>
          </View>
        </ThemeProvider>
      ) : null}
    </Modal>
  )
}

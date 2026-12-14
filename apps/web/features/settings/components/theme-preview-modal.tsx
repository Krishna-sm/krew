"use client"

import {
  type CreateCustomThemeInput,
  CUSTOM_THEME_NAME_MAX_LENGTH,
} from "@krew/contracts-theme"
import { useT } from "@krew/locals/client"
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
  toWebCssVarMap,
} from "@krew/ui-shared/themes"
import type { ColorName } from "@krew/ui-shared/tokens"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { Field } from "@krew/ui/components/field"
import { Icon, type IconName } from "@krew/ui/components/icon"
import { Input, InputGroup } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { getThemeCopy } from "../lib/theme-copy"

export interface ThemePreviewModalProps {
  readonly theme: ThemeContract | null
  readonly isCustomMode?: boolean
  readonly customRgb?: RgbColor
  readonly customTitleOverride?: string
  readonly savedCustomCount?: number
  readonly initialMode: ThemeMode
  readonly onOpenChange: (open: boolean) => void
  readonly onConfirmSwitch: (themeId: string) => void
  readonly onConfirmCustomTheme?: (input: CreateCustomThemeInput) => void
  readonly "data-testid"?: string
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
  readonly ariaKey:
    | "common.theme.customBuilder.redLabel"
    | "common.theme.customBuilder.greenLabel"
    | "common.theme.customBuilder.blueLabel"
}[] = [
  {
    key: "r",
    prefixKey: "common.theme.customBuilder.red",
    ariaKey: "common.theme.customBuilder.redLabel",
  },
  {
    key: "g",
    prefixKey: "common.theme.customBuilder.green",
    ariaKey: "common.theme.customBuilder.greenLabel",
  },
  {
    key: "b",
    prefixKey: "common.theme.customBuilder.blue",
    ariaKey: "common.theme.customBuilder.blueLabel",
  },
]

const TOKEN_STRIP: readonly ColorName[] = [
  "brand",
  "brand-strong",
  "bg",
  "surface",
]

export function ThemePreviewModal({
  theme,
  isCustomMode = false,
  customRgb = DEFAULT_CUSTOM_RGB,
  customTitleOverride,
  savedCustomCount = 0,
  initialMode,
  onOpenChange,
  onConfirmSwitch,
  onConfirmCustomTheme,
  "data-testid": testId = "theme-switch-alert",
}: ThemePreviewModalProps) {
  const { t } = useT()
  const [previewMode, setPreviewMode] = React.useState<ThemeMode>(initialMode)
  const [activeTab, setActiveTab] = React.useState<PreviewTabKey>("home")
  const [draftRgb, setDraftRgb] = React.useState<RgbColor>(customRgb)
  const [draftName, setDraftName] = React.useState(
    `Custom ${savedCustomCount + 1}`
  )
  const [nameError, setNameError] = React.useState(false)
  const [tone, setTone] = React.useState<CustomThemeTone>("balanced")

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

  const themeLabel =
    customTitleOverride ??
    (effectiveTheme ? getThemeCopy(effectiveTheme, t).label : "")
  const cssVars = React.useMemo(
    () =>
      effectiveTheme
        ? (toWebCssVarMap(effectiveTheme, previewMode) as React.CSSProperties)
        : undefined,
    [effectiveTheme, previewMode]
  )

  const handleToneSelect = (nextTone: CustomThemeTone) => {
    setTone(nextTone)
    setDraftRgb(generateRgbFromPreference(nextTone))
  }

  const handleGenerate = () => {
    setDraftRgb(generateRgbFromPreference(tone))
  }

  const handleChannelChange = (channel: RgbChannel, rawValue: string) => {
    const parsed = rawValue === "" ? 0 : Number(rawValue)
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
    <Modal open={isOpen} onOpenChange={onOpenChange}>
      <Modal.Backdrop />
      <Modal.Content
        role="alertdialog"
        data-testid={testId}
        style={cssVars}
        className="fixed inset-0 h-dvh max-h-dvh w-screen max-w-none rounded-none border-0 bg-bg transition-colors duration-200 sm:h-dvh sm:max-h-dvh sm:w-screen sm:max-w-none sm:rounded-none"
      >
        <Modal.Header className="px-6 pt-5 pb-3">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 pr-10">
            <div className="flex items-center gap-3">
              {effectiveTheme ? (
                <div
                  className="flex size-10 items-center justify-center rounded-button"
                  style={{
                    backgroundColor: effectiveTheme.krewMark.background,
                  }}
                >
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: effectiveTheme.krewMark.dot }}
                  />
                </div>
              ) : null}
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <Modal.Title>{themeLabel}</Modal.Title>
                  <Badge variant="info">
                    <Badge.Label>{t("common.theme.preview.badge")}</Badge.Label>
                  </Badge>
                </div>
                <Modal.Description>
                  {isCustomMode
                    ? t("common.theme.customBuilder.subtitle")
                    : effectiveTheme
                      ? t("common.theme.switchConfirmDescription", {
                          theme: themeLabel,
                        })
                      : ""}
                </Modal.Description>
              </div>
            </div>

            <div
              role="tablist"
              aria-label={t("common.theme.modeLabel")}
              className="flex items-center gap-1 rounded-full border border-border bg-surface p-1"
            >
              {THEME_MODES.map((modeOption) => {
                const isSelected = previewMode === modeOption
                const meta = MODE_BUTTONS[modeOption]
                return (
                  <Button
                    key={modeOption}
                    variant="ghost"
                    size="sm"
                    role="tab"
                    aria-selected={isSelected}
                    data-testid={`theme-preview-mode-${modeOption}`}
                    onClick={() => setPreviewMode(modeOption)}
                    className={
                      isSelected
                        ? "gap-1.5 rounded-full bg-brand-soft px-3"
                        : "gap-1.5 rounded-full px-3"
                    }
                  >
                    <Icon
                      name={meta.icon}
                      size="sm"
                      color={isSelected ? "brand-text" : "text-muted"}
                    />
                    <Typography
                      as="span"
                      variant="caption-12-medium"
                      color={isSelected ? "brand-text" : "text-muted"}
                    >
                      {t(meta.labelKey)}
                    </Typography>
                  </Button>
                )
              })}
            </div>
          </div>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="flex flex-1 flex-col items-center justify-center bg-bg px-6 py-5">
          {effectiveTheme ? (
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 lg:flex-row lg:items-center">
              {isCustomMode ? (
                <Card
                  padding="lg"
                  data-testid="theme-custom-builder"
                  className="flex flex-1 flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        data-testid="theme-custom-hex-swatch"
                        className="size-8 rounded-button border border-border"
                        style={{ backgroundColor: rgbToHex(draftRgb) }}
                      />
                      <div className="flex flex-col">
                        <Typography
                          as="span"
                          variant="body-14-medium"
                          color="text"
                        >
                          {t("common.theme.customBuilder.title")}
                        </Typography>
                        <Typography
                          as="span"
                          variant="caption-12"
                          color="text-muted"
                        >
                          {rgbToHex(draftRgb).toUpperCase()}
                        </Typography>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleGenerate}
                      data-testid="theme-custom-generate"
                      className="gap-1.5"
                    >
                      <Icon name="Sparkles" size="sm" color="brand-text" />
                      {t("common.actions.generate")}
                    </Button>
                  </div>

                  <Field invalid={nameError}>
                    <Field.Label htmlFor="theme-custom-name-input">
                      {t("common.theme.customBuilder.nameLabel")}
                    </Field.Label>
                    <Input
                      id="theme-custom-name-input"
                      data-testid="theme-custom-input-name"
                      maxLength={CUSTOM_THEME_NAME_MAX_LENGTH}
                      placeholder={t(
                        "common.theme.customBuilder.namePlaceholder"
                      )}
                      value={draftName}
                      onChange={(e) => {
                        setDraftName(e.target.value)
                        if (nameError) setNameError(false)
                      }}
                    />
                    {nameError ? (
                      <Field.Error>
                        {t("common.theme.customBuilder.nameRequired")}
                      </Field.Error>
                    ) : null}
                  </Field>

                  <div className="flex flex-col gap-2">
                    <Typography
                      as="span"
                      variant="caption-12-medium"
                      color="text-muted"
                    >
                      {t("common.theme.customBuilder.toneLabel")}
                    </Typography>
                    <div
                      role="tablist"
                      aria-label={t("common.theme.customBuilder.toneLabel")}
                      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                    >
                      {CUSTOM_THEME_TONES.map((toneOption) => {
                        const isSelected = tone === toneOption
                        return (
                          <Button
                            key={toneOption}
                            variant={isSelected ? "secondary" : "ghost"}
                            size="sm"
                            role="tab"
                            aria-selected={isSelected}
                            data-testid={`theme-custom-tone-${toneOption}`}
                            onClick={() => handleToneSelect(toneOption)}
                            className={
                              isSelected ? "border-brand bg-brand-soft" : ""
                            }
                          >
                            <Typography
                              as="span"
                              variant="caption-12-medium"
                              color={isSelected ? "brand-text" : "text-muted"}
                            >
                              {t(TONE_LABELS[toneOption])}
                            </Typography>
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {RGB_CHANNELS.map((channel) => (
                      <InputGroup key={channel.key}>
                        <InputGroup.Prefix>
                          <Typography
                            as="span"
                            variant="caption-12-medium"
                            color="text-muted"
                          >
                            {t(channel.prefixKey)}
                          </Typography>
                        </InputGroup.Prefix>
                        <InputGroup.Input
                          type="number"
                          min={0}
                          max={255}
                          aria-label={t(channel.ariaKey)}
                          data-testid={`theme-custom-input-${channel.key}`}
                          value={String(draftRgb[channel.key])}
                          onChange={(e) =>
                            handleChannelChange(channel.key, e.target.value)
                          }
                        />
                      </InputGroup>
                    ))}
                  </div>
                </Card>
              ) : null}

              <div
                data-testid="theme-preview-stage"
                style={cssVars}
                className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-between gap-6 transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-0.5">
                    <Typography variant="heading-20" as="span" color="text">
                      {t("common.theme.preview.greeting")}
                    </Typography>
                    <Typography variant="caption-12" color="text-muted">
                      {t("common.theme.preview.attendanceTitle")}
                    </Typography>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1.5">
                    {TOKEN_STRIP.map((token) => (
                      <span
                        key={token}
                        className="size-3 rounded-full border border-border"
                        style={{
                          backgroundColor:
                            effectiveTheme.colors[token][previewMode],
                        }}
                      />
                    ))}
                  </div>
                </div>

                {activeTab === "home" ? (
                  <div className="flex flex-col gap-4">
                    <Card
                      padding="lg"
                      className="flex flex-col gap-4 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon
                            name="CalendarCheck"
                            size="sm"
                            color="brand-text"
                          />
                          <Typography
                            as="span"
                            variant="body-14-medium"
                            color="text"
                          >
                            {t("common.theme.preview.attendanceTitle")}
                          </Typography>
                        </div>
                        <Badge variant="success">
                          <Badge.Dot />
                          <Badge.Label>
                            {t("common.theme.preview.active")}
                          </Badge.Label>
                        </Badge>
                      </div>

                      <div className="flex items-end justify-between">
                        <div className="flex flex-col gap-1">
                          <Typography
                            as="span"
                            variant="display-28"
                            color="brand-text"
                          >
                            {t("common.theme.preview.workedHours")}
                          </Typography>
                          <Typography
                            as="span"
                            variant="caption-12"
                            color="text-muted"
                          >
                            {t("common.theme.preview.punchInTime")}
                          </Typography>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-chip bg-brand-strong px-3.5 py-2 text-surface">
                          <Icon name="Clock" size="sm" color="currentColor" />
                          <Typography
                            as="span"
                            variant="caption-12-medium"
                            color="surface"
                          >
                            {t("common.actions.punchIn")}
                          </Typography>
                        </div>
                      </div>

                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-soft">
                        <div className="h-full w-3/4 rounded-full bg-brand" />
                      </div>
                    </Card>

                    <Card
                      padding="md"
                      className="flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-button bg-brand-soft">
                          <Icon name="Plane" size="sm" color="brand-text" />
                        </div>
                        <div className="flex flex-col">
                          <Typography
                            as="span"
                            variant="body-14-medium"
                            color="text"
                          >
                            {t("common.theme.preview.leaveTitle")}
                          </Typography>
                          <Typography
                            as="span"
                            variant="caption-12"
                            color="text-muted"
                          >
                            {t("common.theme.preview.leaveBalance")}
                          </Typography>
                        </div>
                      </div>
                      <Badge variant="success">
                        <Badge.Dot />
                        <Badge.Label>
                          {t("common.theme.preview.leaveStatus")}
                        </Badge.Label>
                      </Badge>
                    </Card>
                  </div>
                ) : null}

                {activeTab === "leaves" ? (
                  <Card
                    padding="lg"
                    className="flex flex-col gap-3.5 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-button bg-brand-soft">
                          <Icon name="Plane" size="sm" color="brand-text" />
                        </div>
                        <div className="flex flex-col">
                          <Typography
                            as="span"
                            variant="subhead-16"
                            color="text"
                          >
                            {t("common.theme.preview.leaveTitle")}
                          </Typography>
                          <Typography
                            as="span"
                            variant="caption-12"
                            color="text-muted"
                          >
                            {t("common.theme.preview.leaveBalance")}
                          </Typography>
                        </div>
                      </div>
                      <Badge variant="success">
                        <Badge.Dot />
                        <Badge.Label>
                          {t("common.theme.preview.leaveStatus")}
                        </Badge.Label>
                      </Badge>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-soft">
                      <div className="h-full w-2/5 rounded-full bg-brand" />
                    </div>
                  </Card>
                ) : null}

                {activeTab === "settings" ? (
                  <Card padding="none" className="overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-button bg-brand-soft">
                          <Icon name="Palette" size="sm" color="brand-text" />
                        </div>
                        <Typography
                          as="span"
                          variant="body-14-medium"
                          color="text"
                        >
                          {t("common.theme.title")}
                        </Typography>
                      </div>
                      <Typography
                        as="span"
                        variant="caption-12-medium"
                        color="brand-text"
                      >
                        {themeLabel}
                      </Typography>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex items-center justify-between px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-button bg-brand-soft">
                          <Icon name="Bell" size="sm" color="brand-text" />
                        </div>
                        <Typography
                          as="span"
                          variant="body-14-medium"
                          color="text"
                        >
                          {t("common.settings.notifications")}
                        </Typography>
                      </div>
                      <Badge variant="success">
                        <Badge.Label>
                          {t("common.theme.preview.active")}
                        </Badge.Label>
                      </Badge>
                    </div>
                  </Card>
                ) : null}

                <div
                  role="tablist"
                  data-testid="theme-preview-tabbar"
                  className="flex items-center justify-between rounded-chip border border-border bg-surface p-1.5"
                >
                  {PREVIEW_TABS.map((tab) => {
                    const isTabActive = activeTab === tab.key
                    return (
                      <Button
                        key={tab.key}
                        variant="ghost"
                        size="sm"
                        role="tab"
                        aria-selected={isTabActive}
                        data-testid={`theme-preview-tab-${tab.key}`}
                        onClick={() => setActiveTab(tab.key)}
                        className={
                          isTabActive
                            ? "flex-1 gap-1.5 rounded-chip bg-brand-soft"
                            : "flex-1 gap-1.5 rounded-chip"
                        }
                      >
                        <Icon
                          name={tab.icon}
                          size="sm"
                          color={isTabActive ? "brand-text" : "text-muted"}
                        />
                        <Typography
                          as="span"
                          variant="caption-12-medium"
                          color={isTabActive ? "brand-text" : "text-muted"}
                        >
                          {t(tab.labelKey)}
                        </Typography>
                      </Button>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </Modal.Body>

        <Modal.Footer className="border-t border-border bg-surface px-6 py-4">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4">
            <Typography
              as="span"
              variant="body-14"
              color="text-muted"
              className="hidden sm:inline"
            >
              {isCustomMode
                ? t("common.theme.customBuilder.subtitle")
                : effectiveTheme
                  ? t("common.theme.switchConfirmDescription", {
                      theme: themeLabel,
                    })
                  : ""}
            </Typography>
            <div className="ml-auto flex items-center gap-3">
              <Button
                variant="secondary"
                onClick={() => onOpenChange(false)}
                data-testid="theme-switch-cancel"
              >
                {t("common.actions.cancel")}
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                data-testid="theme-switch-confirm"
              >
                {isCustomMode
                  ? t("common.actions.save")
                  : t("common.actions.switch")}
              </Button>
            </div>
          </div>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

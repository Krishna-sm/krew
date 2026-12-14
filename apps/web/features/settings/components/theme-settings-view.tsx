"use client"

import type {
  CreateCustomThemeInput,
  CustomThemeRecord,
} from "@krew/contracts-theme"
import type { TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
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
import type { ColorName } from "@krew/ui-shared/tokens"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { Icon, type IconName } from "@krew/ui/components/icon"
import { RadioGroup } from "@krew/ui/components/radio-group"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { getThemeCopy } from "../lib/theme-copy"
import { ThemePreviewModal } from "./theme-preview-modal"

export interface ThemeSettingsViewProps {
  readonly themes: readonly ThemeContract[]
  readonly activeThemeId: string
  readonly activeCustomThemeId?: string | null
  readonly savedCustomThemes?: readonly CustomThemeRecord[]
  readonly preference: ThemePreference
  readonly resolvedMode: ThemeMode
  readonly customRgb?: RgbColor
  readonly onSelectTheme: (themeId: string) => void
  readonly onSelectSavedCustomTheme?: (customThemeId: string) => void
  readonly onApplyCustomTheme?: (input: CreateCustomThemeInput) => void
  readonly onDeleteCustomTheme?: (customThemeId: string) => void
  readonly onSelectPreference: (preference: ThemePreference) => void
}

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

function ModeSpecimenThumbnail({
  mode,
  theme,
  specimen,
}: {
  mode: ThemePreference
  theme: ThemeContract
  specimen: string
}) {
  const light = theme.colors
  const dark = theme.colors

  if (mode === "system") {
    return (
      <div
        aria-hidden="true"
        className="relative flex h-20 w-full overflow-hidden rounded-button border border-border"
      >
        <div
          className="flex flex-1 flex-col justify-between p-2.5"
          style={{ backgroundColor: light.bg.light }}
        >
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: light.brand.light }}
          />
          <div
            className="flex items-center justify-center rounded-md border px-2 py-1"
            style={{
              backgroundColor: light.surface.light,
              borderColor: light.border.light,
            }}
          >
            <Typography
              as="span"
              variant="subhead-16"
              style={{ color: light.text.light }}
            >
              {specimen.slice(0, 1)}
            </Typography>
          </div>
        </div>
        <div
          className="flex flex-1 flex-col justify-between border-l p-2.5"
          style={{
            backgroundColor: dark.bg.dark,
            borderColor: dark.border.dark,
          }}
        >
          <span
            className="size-2 self-end rounded-full"
            style={{ backgroundColor: dark.brand.dark }}
          />
          <div
            className="flex items-center justify-center rounded-md border px-2 py-1"
            style={{
              backgroundColor: dark.surface.dark,
              borderColor: dark.border.dark,
            }}
          >
            <Typography
              as="span"
              variant="subhead-16"
              style={{ color: dark.text.dark }}
            >
              {specimen.slice(-1)}
            </Typography>
          </div>
        </div>
      </div>
    )
  }

  const resolved: ThemeMode = mode === "dark" ? "dark" : "light"
  const c = (name: ColorName) => theme.colors[name][resolved]

  return (
    <div
      aria-hidden="true"
      className="flex h-20 w-full flex-col justify-between rounded-button border p-2.5"
      style={{
        backgroundColor: c("bg"),
        borderColor: c("border"),
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: c("brand") }}
        />
        <span
          className="h-2 w-8 rounded-full"
          style={{ backgroundColor: c("brand-soft") }}
        />
      </div>
      <div
        className="flex items-center justify-between rounded-md border px-2.5 py-1.5"
        style={{
          backgroundColor: c("surface"),
          borderColor: c("border"),
        }}
      >
        <Typography
          as="span"
          variant="body-14-medium"
          style={{ color: c("text") }}
        >
          {specimen}
        </Typography>
        <span
          className="h-3 w-6 rounded-full"
          style={{ backgroundColor: c("brand-strong") }}
        />
      </div>
    </div>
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
    <div
      data-testid={`theme-mini-preview-${theme.id}`}
      aria-hidden="true"
      className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-transform duration-150"
      style={{
        borderColor: selected ? c("brand") : c("border"),
        backgroundColor: c("brand"),
      }}
    >
      <span
        className="absolute right-0 bottom-0 left-0 h-1/2"
        style={{ backgroundColor: c("brand-soft") }}
      />
      <span
        className="absolute right-0 bottom-0 size-5 rounded-tl-full"
        style={{ backgroundColor: c("brand-strong") }}
      />
      {selected ? (
        <span
          className="relative z-10 flex size-5 items-center justify-center rounded-full shadow-xs"
          style={{
            backgroundColor: c("surface"),
            color: c("brand-text"),
          }}
        >
          <Icon name="Check" size={12} color="currentColor" />
        </span>
      ) : theme.id === CUSTOM_THEME_ID ? (
        <span
          className="relative z-10 flex size-5 items-center justify-center rounded-full shadow-xs"
          style={{
            backgroundColor: c("surface"),
            color: c("brand-text"),
          }}
        >
          <Icon name="Sparkles" size={11} color="currentColor" />
        </span>
      ) : null}
    </div>
  )
}

function ThemePaletteOptionCard({
  optionValue,
  testIdId,
  theme,
  label,
  mode,
  selected,
  activeBadgeLabel,
  onClick,
  trailingAction,
}: {
  optionValue: string
  testIdId: string
  theme: ThemeContract
  label: string
  mode: ThemeMode
  selected: boolean
  activeBadgeLabel: string
  onClick?: () => void
  trailingAction?: React.ReactNode
}) {
  return (
    <Card
      padding="none"
      variant={selected ? "highlight" : "base"}
      data-testid={`theme-card-${testIdId}`}
      className="flex items-center overflow-hidden transition-colors hover:bg-bg/40"
    >
      <RadioGroup.Item
        value={optionValue}
        data-testid={`theme-option-${testIdId}`}
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center justify-between gap-3.5 px-4 py-3.5"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <DualToneThemeDisc theme={theme} mode={mode} selected={selected} />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <Typography
                variant="body-14-medium"
                color="text"
                className="truncate"
              >
                {label}
              </Typography>
              {selected ? (
                <Badge variant="success">
                  <Badge.Label>{activeBadgeLabel}</Badge.Label>
                </Badge>
              ) : null}
            </div>
            <div
              data-testid={`theme-swatches-${testIdId}`}
              className="flex items-center gap-1"
            >
              {SWATCH_TOKENS.map((token) => (
                <span
                  key={token}
                  data-testid={`theme-swatch-${testIdId}-${token}`}
                  className="size-2.5 rounded-full border border-border"
                  style={{
                    backgroundColor: theme.colors[token][mode],
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <RadioGroup.Indicator
          aria-label={label}
          data-testid={`theme-radio-${testIdId}`}
          className="shrink-0"
        />
      </RadioGroup.Item>
      {trailingAction ? <div className="pr-2.5">{trailingAction}</div> : null}
    </Card>
  )
}

const CUSTOM_PREFIX = "custom:"

export function ThemeSettingsView({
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
}: ThemeSettingsViewProps) {
  const { t } = useT()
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
    <div
      data-testid="theme-settings-view"
      className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6 sm:p-8"
    >
      <header className="flex flex-col gap-1">
        <Typography variant="display-28" as="h1" color="text">
          {t("common.theme.title")}
        </Typography>
        <Typography variant="body-14" color="text-muted">
          {t("common.theme.subtitle")}
        </Typography>
      </header>

      <section
        aria-labelledby="theme-mode-heading"
        data-testid="theme-mode-section"
        className="flex flex-col gap-3"
      >
        <Typography
          id="theme-mode-heading"
          variant="caption-12-medium"
          as="h2"
          color="text-muted"
          className="tracking-wider uppercase"
        >
          {t("common.theme.modeLabel")}
        </Typography>
        <div
          role="radiogroup"
          aria-label={t("common.theme.modeLabel")}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {ORDERED_PREFERENCES.map((item) => {
            const isSelected = preference === item
            const meta = MODE_META[item]
            return (
              <Button
                key={item}
                variant="ghost"
                role="radio"
                aria-checked={isSelected}
                data-testid={`theme-mode-${item}`}
                onClick={() => onSelectPreference(item)}
                className={
                  isSelected
                    ? "h-auto flex-col items-stretch gap-2.5 rounded-card border-2 border-brand bg-surface p-2.5 text-left"
                    : "h-auto flex-col items-stretch gap-2.5 rounded-card border border-border bg-surface p-2.5 text-left hover:bg-bg/50"
                }
              >
                {activeTheme ? (
                  <ModeSpecimenThumbnail
                    mode={item}
                    theme={activeTheme}
                    specimen={t("common.theme.preview.specimen")}
                  />
                ) : null}
                <div className="flex items-center justify-between px-1 pb-0.5">
                  <div className="flex items-center gap-1.5">
                    <Icon
                      name={meta.icon}
                      size="sm"
                      color={isSelected ? "brand-text" : "text-muted"}
                    />
                    <Typography
                      as="span"
                      variant="body-14-medium"
                      color={isSelected ? "text" : "text-muted"}
                    >
                      {t(meta.labelKey)}
                    </Typography>
                  </div>
                  {isSelected ? (
                    <span className="size-2 rounded-full bg-brand" />
                  ) : null}
                </div>
              </Button>
            )
          })}
        </div>
      </section>

      <section
        aria-labelledby="theme-palette-heading"
        data-testid="theme-palette-section"
        className="flex flex-col gap-3"
      >
        <Typography
          id="theme-palette-heading"
          variant="caption-12-medium"
          as="h2"
          color="text-muted"
          className="tracking-wider uppercase"
        >
          {t("common.theme.paletteLabel")}
        </Typography>
        <RadioGroup
          value={selectedRadioValue}
          onValueChange={handleRequestThemeSwitch}
          aria-label={t("common.theme.paletteLabel")}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {paletteThemes.map((item) => {
            const isSelected =
              item.id === CUSTOM_THEME_ID
                ? activeThemeId === CUSTOM_THEME_ID && !activeCustomThemeId
                : item.id === activeThemeId
            const { label: itemLabel } = getThemeCopy(item, t)
            return (
              <ThemePaletteOptionCard
                key={item.id}
                optionValue={item.id}
                testIdId={item.id}
                theme={item}
                label={itemLabel}
                mode={resolvedMode}
                selected={isSelected}
                activeBadgeLabel={t("common.theme.preview.active")}
                onClick={() => {
                  if (item.id === CUSTOM_THEME_ID) {
                    setPendingThemeId(CUSTOM_THEME_ID)
                  }
                }}
              />
            )
          })}
        </RadioGroup>
      </section>

      {savedCustomCards.length > 0 ? (
        <section
          aria-labelledby="theme-saved-custom-heading"
          data-testid="theme-saved-custom-section"
          className="flex flex-col gap-3"
        >
          <Typography
            id="theme-saved-custom-heading"
            variant="caption-12-medium"
            as="h2"
            color="text-muted"
            className="tracking-wider uppercase"
          >
            {t("common.theme.customBuilder.savedLabel")}
          </Typography>
          <RadioGroup
            value={selectedRadioValue}
            onValueChange={handleRequestThemeSwitch}
            aria-label={t("common.theme.customBuilder.savedLabel")}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {savedCustomCards.map(({ record, theme }) => {
              const optionValue = `${CUSTOM_PREFIX}${record.id}`
              const isSelected =
                activeThemeId === CUSTOM_THEME_ID &&
                activeCustomThemeId === record.id
              return (
                <ThemePaletteOptionCard
                  key={record.id}
                  optionValue={optionValue}
                  testIdId={`custom-${record.id}`}
                  theme={theme}
                  label={record.name}
                  mode={resolvedMode}
                  selected={isSelected}
                  activeBadgeLabel={t("common.theme.preview.active")}
                  trailingAction={
                    onDeleteCustomTheme ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={t(
                          "common.theme.customBuilder.deleteAriaLabel",
                          { name: record.name }
                        )}
                        data-testid={`theme-custom-delete-${record.id}`}
                        onClick={() => onDeleteCustomTheme(record.id)}
                      >
                        <Icon name="Trash" size="sm" color="text-muted" />
                      </Button>
                    ) : null
                  }
                />
              )
            })}
          </RadioGroup>
        </section>
      ) : null}

      <ThemePreviewModal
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
        data-testid="theme-switch-alert"
      />
    </div>
  )
}

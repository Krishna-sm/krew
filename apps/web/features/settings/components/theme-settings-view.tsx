"use client"

import type { TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
import {
  THEME_PREFERENCES,
  type ThemeContract,
  type ThemeMode,
  type ThemePreference,
} from "@krew/ui-shared/themes"
import type { ColorName } from "@krew/ui-shared/tokens"
import { Alert } from "@krew/ui/components/alert"
import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { Icon, type IconName } from "@krew/ui/components/icon"
import { RadioGroup } from "@krew/ui/components/radio-group"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

export interface ThemeSettingsViewProps {
  readonly themes: readonly ThemeContract[]
  readonly activeThemeId: string
  readonly preference: ThemePreference
  readonly resolvedMode: ThemeMode
  readonly onSelectTheme: (themeId: string) => void
  readonly onSelectPreference: (preference: ThemePreference) => void
}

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

function ThemeMiniPreview({
  theme,
  mode,
}: {
  theme: ThemeContract
  mode: ThemeMode
}) {
  const c = (name: ColorName) => theme.colors[name][mode]

  return (
    <div
      data-testid={`theme-mini-preview-${theme.id}`}
      aria-hidden="true"
      className="w-full overflow-hidden rounded-button border p-2.5"
      style={{
        backgroundColor: c("bg"),
        borderColor: c("border"),
      }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <div
            className="size-2.5 rounded-full"
            style={{ backgroundColor: c("brand") }}
          />
          <div
            className="h-2 w-12 rounded-full"
            style={{ backgroundColor: c("text") }}
          />
        </div>
        <div
          className="h-3.5 w-8 rounded-chip"
          style={{ backgroundColor: c("brand-soft") }}
        />
      </div>
      <div
        className="rounded-md border p-2"
        style={{
          backgroundColor: c("surface"),
          borderColor: c("border"),
        }}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div
            className="h-2 w-16 rounded-full"
            style={{ backgroundColor: c("text") }}
          />
          <div
            className="h-2 w-6 rounded-full"
            style={{ backgroundColor: c("status-approved") }}
          />
        </div>
        <div
          className="mb-2 h-1.5 w-24 rounded-full"
          style={{ backgroundColor: c("text-muted") }}
        />
        <div
          className="h-4 w-14 rounded-md"
          style={{ backgroundColor: c("brand-strong") }}
        />
      </div>
    </div>
  )
}

function getThemeCopy(theme: ThemeContract, t: ReturnType<typeof useT>["t"]) {
  const presetKeys = PRESET_COPY_KEYS[theme.id]
  return {
    label: presetKeys ? t(presetKeys.label) : theme.label,
    description: presetKeys ? t(presetKeys.description) : theme.description,
  }
}

export function ThemeSettingsView({
  themes,
  activeThemeId,
  preference,
  resolvedMode,
  onSelectTheme,
  onSelectPreference,
}: ThemeSettingsViewProps) {
  const { t } = useT()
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
    <div
      data-testid="theme-settings-view"
      className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-6 sm:p-8"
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
          className="grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {THEME_PREFERENCES.map((item) => {
            const isSelected = preference === item
            const meta = MODE_META[item]
            return (
              <Button
                key={item}
                variant={isSelected ? "primary" : "secondary"}
                size="md"
                role="radio"
                aria-checked={isSelected}
                data-testid={`theme-mode-${item}`}
                onClick={() => onSelectPreference(item)}
                className="justify-start gap-2.5"
              >
                <Icon name={meta.icon} size="sm" />
                <Typography as="span" variant="body-14-medium">
                  {t(meta.labelKey)}
                </Typography>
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
          value={activeThemeId}
          onValueChange={handleRequestThemeSwitch}
          aria-label={t("common.theme.paletteLabel")}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {themes.map((item) => {
            const isSelected = item.id === activeThemeId
            const { label: itemLabel, description: itemDescription } =
              getThemeCopy(item, t)
            return (
              <Card
                key={item.id}
                padding="none"
                variant={isSelected ? "highlight" : "base"}
                data-testid={`theme-card-${item.id}`}
                className="overflow-hidden transition-colors hover:bg-bg/40"
              >
                <RadioGroup.Item
                  value={item.id}
                  data-testid={`theme-option-${item.id}`}
                  className="flex w-full flex-col items-stretch justify-start gap-3 p-4"
                >
                  <ThemeMiniPreview theme={item} mode={resolvedMode} />
                  <div className="flex w-full items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <Typography
                          variant="body-14-medium"
                          color="text"
                          className="truncate"
                        >
                          {itemLabel}
                        </Typography>
                        <div
                          data-testid={`theme-swatches-${item.id}`}
                          className="flex items-center gap-1"
                        >
                          {SWATCH_TOKENS.map((token) => (
                            <span
                              key={token}
                              data-testid={`theme-swatch-${item.id}-${token}`}
                              className="size-3 rounded-full border border-border"
                              style={{
                                backgroundColor:
                                  item.colors[token][resolvedMode],
                              }}
                            />
                          ))}
                        </div>
                      </div>
                      <Typography
                        variant="caption-12"
                        color="text-muted"
                        className="line-clamp-2 font-normal"
                      >
                        {itemDescription}
                      </Typography>
                    </div>
                    <RadioGroup.Indicator
                      aria-label={itemLabel}
                      data-testid={`theme-radio-${item.id}`}
                      className="mt-0.5 shrink-0"
                    />
                  </div>
                </RadioGroup.Item>
              </Card>
            )
          })}
        </RadioGroup>
      </section>

      <Alert
        open={Boolean(pendingTheme)}
        onOpenChange={(open) => {
          if (!open) setPendingThemeId(null)
        }}
        data-testid="theme-switch-alert"
        brand={
          <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft">
            <Icon name="Palette" size="md" color="brand-text" />
          </div>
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
            onClick: () => setPendingThemeId(null),
            "data-testid": "theme-switch-cancel",
          },
          {
            children: t("common.actions.switch"),
            variant: "primary",
            onClick: handleConfirmThemeSwitch,
            "data-testid": "theme-switch-confirm",
          },
        ]}
      />
    </div>
  )
}

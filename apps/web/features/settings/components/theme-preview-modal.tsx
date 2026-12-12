"use client"

import { useT } from "@krew/locals/client"
import {
  THEME_MODES,
  type ThemeContract,
  type ThemeMode,
  toWebCssVarMap,
} from "@krew/ui-shared/themes"
import type { ColorName } from "@krew/ui-shared/tokens"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { Icon, type IconName } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { getThemeCopy } from "../lib/theme-copy"

export interface ThemePreviewModalProps {
  readonly theme: ThemeContract | null
  readonly initialMode: ThemeMode
  readonly onOpenChange: (open: boolean) => void
  readonly onConfirmSwitch: (themeId: string) => void
  readonly "data-testid"?: string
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

const TOKEN_STRIP: readonly ColorName[] = [
  "brand",
  "brand-strong",
  "bg",
  "surface",
]

export function ThemePreviewModal({
  theme,
  initialMode,
  onOpenChange,
  onConfirmSwitch,
  "data-testid": testId = "theme-switch-alert",
}: ThemePreviewModalProps) {
  const { t } = useT()
  const [previewMode, setPreviewMode] = React.useState<ThemeMode>(initialMode)
  const [activeTab, setActiveTab] = React.useState<PreviewTabKey>("home")

  React.useEffect(() => {
    if (theme) {
      setPreviewMode(initialMode)
      setActiveTab("home")
    }
  }, [theme, initialMode])

  const themeLabel = theme ? getThemeCopy(theme, t).label : ""
  const cssVars = React.useMemo(
    () =>
      theme
        ? (toWebCssVarMap(theme, previewMode) as React.CSSProperties)
        : undefined,
    [theme, previewMode]
  )

  const handleConfirm = () => {
    if (!theme) return
    const targetId = theme.id
    onOpenChange(false)
    onConfirmSwitch(targetId)
  }

  return (
    <Modal open={Boolean(theme)} onOpenChange={onOpenChange}>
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
              {theme ? (
                <div
                  className="flex size-10 items-center justify-center rounded-button"
                  style={{ backgroundColor: theme.krewMark.background }}
                >
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: theme.krewMark.dot }}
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
                  {theme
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

        <Modal.Body className="flex flex-1 flex-col items-center justify-center bg-bg px-6 py-6">
          {theme ? (
            <div
              data-testid="theme-preview-stage"
              style={cssVars}
              className="mx-auto flex w-full max-w-lg flex-col justify-between gap-6 transition-colors duration-200"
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
                        backgroundColor: theme.colors[token][previewMode],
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
                        <Typography as="span" variant="subhead-16" color="text">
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
              {theme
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
                {t("common.actions.switch")}
              </Button>
            </div>
          </div>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

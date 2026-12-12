"use client"

import { useT } from "@krew/locals/client"
import {
  THEME_MODES,
  type ThemeContract,
  type ThemeMode,
  toWebCssVarMap,
} from "@krew/ui-shared/themes"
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
        <Modal.Header className="border-b border-border bg-surface px-6 py-4">
          <div className="mx-auto w-full max-w-xl pr-10">
            <Modal.Title>{themeLabel}</Modal.Title>
            <Modal.Description>
              {theme
                ? t("common.theme.switchConfirmDescription", {
                    theme: themeLabel,
                  })
                : ""}
            </Modal.Description>
          </div>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="flex flex-1 flex-col justify-center gap-4 bg-bg px-6 py-6">
          <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
            <div
              role="tablist"
              aria-label={t("common.theme.modeLabel")}
              className="flex gap-2"
            >
              {THEME_MODES.map((modeOption) => {
                const isSelected = previewMode === modeOption
                const meta = MODE_BUTTONS[modeOption]
                return (
                  <Button
                    key={modeOption}
                    variant={isSelected ? "secondary" : "ghost"}
                    size="sm"
                    role="tab"
                    aria-selected={isSelected}
                    data-testid={`theme-preview-mode-${modeOption}`}
                    onClick={() => setPreviewMode(modeOption)}
                    className="flex-1 gap-1.5"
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

            {theme ? (
              <div
                data-testid="theme-preview-stage"
                style={cssVars}
                className="flex flex-col gap-3 rounded-sheet border border-border bg-bg p-4 transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      style={{ backgroundColor: theme.krewMark.background }}
                      className="flex size-8 items-center justify-center rounded-button"
                    >
                      <span
                        style={{ backgroundColor: theme.krewMark.dot }}
                        className="size-2.5 rounded-full"
                      />
                    </div>
                    <div className="flex flex-col">
                      <Typography
                        as="span"
                        variant="body-14-medium"
                        color="text"
                      >
                        {t("common.theme.preview.greeting")}
                      </Typography>
                      <Typography
                        as="span"
                        variant="caption-12"
                        color="text-muted"
                      >
                        {themeLabel}
                      </Typography>
                    </div>
                  </div>
                  <div className="flex size-8 items-center justify-center rounded-full border border-border bg-surface">
                    <Icon name="Bell" size="sm" color="text" />
                  </div>
                </div>

                <Card
                  padding="md"
                  className={
                    activeTab === "home"
                      ? "flex flex-col gap-3 border-brand transition-colors"
                      : "flex flex-col gap-3 transition-colors"
                  }
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon name="CalendarCheck" size="sm" color="brand-text" />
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

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <Typography
                        as="span"
                        variant="caption-12"
                        color="text-muted"
                      >
                        {t("common.theme.preview.punchInTime")}
                      </Typography>
                      <Typography as="span" variant="subhead-16" color="text">
                        {t("common.theme.preview.workedHours")}
                      </Typography>
                    </div>
                    <div className="rounded-button bg-brand-strong px-3 py-1.5">
                      <Icon name="Clock" size="sm" color="surface" />
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-brand-soft">
                    <div className="h-full w-3/4 rounded-full bg-brand" />
                  </div>
                </Card>

                <Card
                  padding="md"
                  className={
                    activeTab === "leaves"
                      ? "flex items-center justify-between border-brand transition-colors"
                      : "flex items-center justify-between transition-colors"
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-button bg-brand-soft">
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
          </div>
        </Modal.Body>

        <Modal.Footer className="border-t border-border bg-surface px-6 py-4">
          <div className="mx-auto flex w-full max-w-xl justify-end gap-3">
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
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

import type { ColorName } from "../tokens"

export const NOTICE_VARIANTS = ["success", "warning", "danger", "info"] as const

export type NoticeVariant = (typeof NOTICE_VARIANTS)[number]

export type NoticeIconName =
  | "CheckCircle"
  | "WarningCircle"
  | "XCircle"
  | "Info"

export interface NoticeTone {
  background: ColorName
  foreground: ColorName
  icon: NoticeIconName
  label: string
  urgent: boolean
}

export const NOTICE_TONES: Record<NoticeVariant, NoticeTone> = {
  success: {
    background: "status-approved-bg",
    foreground: "status-approved",
    icon: "CheckCircle",
    label: "Success",
    urgent: false,
  },
  warning: {
    background: "status-pending-bg",
    foreground: "status-pending",
    icon: "WarningCircle",
    label: "Warning",
    urgent: true,
  },
  danger: {
    background: "status-rejected-bg",
    foreground: "status-rejected",
    icon: "XCircle",
    label: "Error",
    urgent: true,
  },
  info: {
    background: "status-upcoming-bg",
    foreground: "status-upcoming",
    icon: "Info",
    label: "Info",
    urgent: false,
  },
}

export type NoticeContent =
  | { title: string; description?: string }
  | { title?: undefined; description: string }

export function noticeAnnouncement(
  variant: NoticeVariant,
  { title, description }: NoticeContent
): string {
  const text = [title, description].filter(Boolean).join(". ")
  return `${NOTICE_TONES[variant].label}: ${text}`
}

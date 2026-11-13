import {
  NOTICE_TONES,
  type NoticeContent,
  type NoticeVariant,
} from "@krew/ui-shared/notice"
import type * as React from "react"

import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Icon } from "../icon"
import { Typography } from "../typography"

export const NOTICE_BACKGROUND_CLASSES: Record<NoticeVariant, string> = {
  success: "bg-status-approved-bg",
  warning: "bg-status-pending-bg",
  danger: "bg-status-rejected-bg",
  info: "bg-status-upcoming-bg",
}

type NoticeDismiss =
  | { dismissible?: false; onDismiss?: undefined }
  | { dismissible: true; onDismiss: () => void }

export type NoticeProps = NoticeContent &
  NoticeDismiss & {
    variant: NoticeVariant
    icon?: React.ReactNode
    action?: React.ReactNode
    className?: string
    id?: string
    "data-testid"?: string
  }

export function Notice({
  variant,
  title,
  description,
  icon = true,
  action,
  dismissible,
  onDismiss,
  className,
  ...props
}: NoticeProps) {
  const tone = NOTICE_TONES[variant]

  return (
    <div
      role={tone.urgent ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-button p-4",
        NOTICE_BACKGROUND_CLASSES[variant],
        className
      )}
      {...props}
    >
      {icon === true ? (
        <Icon
          name={tone.icon}
          size="sm"
          color={tone.foreground}
          className="shrink-0"
          aria-hidden
          data-testid="notice-icon"
        />
      ) : (
        icon
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Typography as="span" variant="body-14" className="sr-only">
          {`${tone.label}: `}
        </Typography>
        {title && (
          <Typography
            variant="body-14-medium"
            color="text"
            className="wrap-break-word"
          >
            {title}
          </Typography>
        )}
        {description && (
          <Typography
            variant="body-14"
            color={title ? "text-muted" : "text"}
            className="wrap-break-word"
          >
            {description}
          </Typography>
        )}
        {action && <div className="mt-2 flex flex-wrap gap-2">{action}</div>}
      </div>
      {dismissible && (
        <Button
          variant="ghost"
          aria-label="Dismiss"
          className="-my-3 -mr-3 size-11 shrink-0 px-0 text-text-muted hover:bg-text/10 hover:text-text"
          onClick={onDismiss}
        >
          <Icon name="X" size={16} />
        </Button>
      )}
    </div>
  )
}

import {
  NOTICE_TONES,
  noticeAnnouncement,
  type NoticeContent,
  type NoticeVariant,
} from "@krew/ui-shared/notice"
import * as React from "react"
import {
  AccessibilityInfo,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"

import { Button } from "./button"
import { Icon } from "./icon"
import { Typography } from "./typography"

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
    style?: StyleProp<ViewStyle>
    testID?: string
  }

export function Notice({
  variant,
  icon = true,
  action,
  dismissible,
  onDismiss,
  className,
  style,
  testID = "notice",
  ...content
}: NoticeProps) {
  const tone = NOTICE_TONES[variant]
  const { title, description } = content
  const announcement = noticeAnnouncement(variant, content)

  React.useEffect(() => {
    if (tone.urgent) AccessibilityInfo.announceForAccessibility(announcement)
  }, [tone.urgent, announcement])

  return (
    <View
      testID={testID}
      accessibilityRole={tone.urgent ? "alert" : "summary"}
      className={[
        "flex-row items-start gap-3 rounded-button p-4",
        NOTICE_BACKGROUND_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {icon !== false && icon !== null && (
        <View
          testID={`${testID}-icon`}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          className="size-5 items-center justify-center"
        >
          {icon === true ? (
            <Icon name={tone.icon} size="sm" color={tone.foreground} />
          ) : (
            icon
          )}
        </View>
      )}
      <View className="min-w-0 flex-1 gap-0.5">
        <View accessible accessibilityLabel={announcement} className="gap-0.5">
          {title && (
            <Typography variant="body-14-medium" color="text">
              {title}
            </Typography>
          )}
          {description && (
            <Typography variant="body-14" color={title ? "text-muted" : "text"}>
              {description}
            </Typography>
          )}
        </View>
        {action && (
          <View className="mt-2 flex-row flex-wrap gap-2">{action}</View>
        )}
      </View>
      {dismissible && (
        <Button
          variant="ghost"
          accessibilityLabel="Dismiss"
          onPress={onDismiss}
          testID={`${testID}-dismiss`}
          className="-my-3 -mr-3 size-11 px-0"
        >
          <Icon name="X" size={16} color="text-muted" />
        </Button>
      )}
    </View>
  )
}

import type { ButtonVariant } from "@krew/ui-shared/button"
import * as React from "react"
import { View, type ViewProps } from "react-native"
import {
  FourOhFourIllustration,
  KudosHeartIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
} from "../illustration"
import { Button } from "./button"
import { Card } from "./card"
import { Typography } from "./typography"

export type EmptyStateMedia = "not-found" | "error" | "offline" | "empty"

export interface EmptyStateActionProps {
  children: React.ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  loading?: boolean
  className?: string
  testID?: string
}

export interface EmptyStateProps extends ViewProps {
  media?: EmptyStateMedia | React.ReactNode
  title: string
  description?: string
  action?: EmptyStateActionProps | React.ReactNode
  variant?: "card" | "transparent"
  testID?: string
  className?: string
}

function renderMediaNode(media?: EmptyStateMedia | React.ReactNode) {
  if (!media) return null
  if (media === "not-found") return <FourOhFourIllustration />
  if (media === "error") return <UnpluggedDotIllustration />
  if (media === "offline") return <SignalHuntIllustration />
  if (media === "empty") return <KudosHeartIllustration />
  return media
}

export function EmptyState({
  media,
  title,
  description,
  action,
  variant = "card",
  className,
  testID = "empty-state",
  style,
  ...props
}: EmptyStateProps) {
  const content = (
    <View className="w-full items-center justify-center px-4">
      {media ? (
        <View className="w-48 items-center justify-center">
          {renderMediaNode(media)}
        </View>
      ) : null}

      <Typography
        variant="heading-20"
        color="text"
        accessibilityRole="header"
        className="mt-4 text-center"
      >
        {title}
      </Typography>

      {description ? (
        <Typography
          variant="body-14"
          color="text-muted"
          className="mt-1 text-center max-w-xs"
        >
          {description}
        </Typography>
      ) : null}

      {action ? (
        <View className="mt-6 w-full max-w-xs items-center justify-center">
          {React.isValidElement(action) ? (
            action
          ) : (
            <Button
              variant={(action as EmptyStateActionProps).variant ?? "primary"}
              onPress={(action as EmptyStateActionProps).onPress}
              loading={(action as EmptyStateActionProps).loading}
              className={(action as EmptyStateActionProps).className}
              testID={(action as EmptyStateActionProps).testID}
            >
              {(action as EmptyStateActionProps).children}
            </Button>
          )}
        </View>
      ) : null}
    </View>
  )

  if (variant === "transparent") {
    return (
      <View
        testID={testID}
        className={[
          "w-full py-10 bg-transparent items-center justify-center",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
        {...props}
      >
        {content}
      </View>
    )
  }

  return (
    <Card
      testID={testID}
      className={[
        "w-full py-10 border border-border bg-surface rounded-card items-center justify-center shadow-none",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      {...props}
    >
      <Card.Content className="w-full items-center justify-center p-0">
        {content}
      </Card.Content>
    </Card>
  )
}

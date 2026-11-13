import type { ButtonVariant } from "@krew/ui-shared/button"
import type { EmptyStateMedia } from "@krew/ui-shared/empty-state"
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

export interface EmptyStateActionProps {
  children: React.ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  loading?: boolean
  className?: string
  testID?: string
}

export interface EmptyStateProps extends ViewProps {
  media?: EmptyStateMedia
  title: string
  description?: string
  action?: EmptyStateActionProps | React.ReactNode
  variant?: "card" | "transparent"
  testID?: string
  className?: string
}

function isActionProps(
  action: EmptyStateProps["action"]
): action is EmptyStateActionProps {
  return (
    typeof action === "object" &&
    action !== null &&
    !React.isValidElement(action)
  )
}

function renderMediaNode(media?: EmptyStateMedia) {
  if (!media) return null
  if (media === "not-found") return <FourOhFourIllustration />
  if (media === "error") return <UnpluggedDotIllustration />
  if (media === "offline") return <SignalHuntIllustration />
  if (media === "empty") return <KudosHeartIllustration />
  return null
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
          className="mt-1 max-w-xs text-center"
        >
          {description}
        </Typography>
      ) : null}

      {action ? (
        <View className="mt-6 w-full max-w-xs items-center justify-center">
          {isActionProps(action) ? (
            <Button
              variant={action.variant ?? "primary"}
              onPress={action.onPress}
              loading={action.loading}
              className={action.className}
              testID={action.testID}
            >
              {action.children}
            </Button>
          ) : (
            action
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

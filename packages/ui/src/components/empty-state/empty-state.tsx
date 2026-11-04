import type { ButtonVariant } from "@krew/ui-shared/button"
import * as React from "react"
import {
  FourOhFourIllustration,
  KudosHeartIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
} from "../../illustration"
import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Card } from "../card"
import { Typography } from "../typography"

export type EmptyStateMedia = "not-found" | "error" | "offline" | "empty"

export interface EmptyStateActionProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: ButtonVariant
  loading?: boolean
  className?: string
  testID?: string
}

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  media?: EmptyStateMedia | React.ReactNode
  title: string
  description?: string
  action?: EmptyStateActionProps | React.ReactNode
  variant?: "card" | "transparent"
  testID?: string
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
  ...props
}: EmptyStateProps) {
  const content = (
    <>
      {media ? (
        <div
          className="w-48 mx-auto flex items-center justify-center"
          aria-hidden="true"
        >
          {renderMediaNode(media)}
        </div>
      ) : null}

      <Typography
        as="h2"
        variant="heading-20"
        color="text"
        className="mt-4 text-center"
      >
        {title}
      </Typography>

      {description ? (
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-1 max-w-sm text-center"
        >
          {description}
        </Typography>
      ) : null}

      {action ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          {React.isValidElement(action) ? (
            action
          ) : (
            <Button
              variant={(action as EmptyStateActionProps).variant ?? "primary"}
              onClick={(action as EmptyStateActionProps).onClick}
              loading={(action as EmptyStateActionProps).loading}
              className={(action as EmptyStateActionProps).className}
              data-testid={(action as EmptyStateActionProps).testID}
            >
              {(action as EmptyStateActionProps).children}
            </Button>
          )}
        </div>
      ) : null}
    </>
  )

  if (variant === "transparent") {
    return (
      <div
        data-testid={testID}
        className={cn(
          "w-full py-10 bg-transparent border-0 flex flex-col items-center justify-center text-center",
          className
        )}
        {...props}
      >
        {content}
      </div>
    )
  }

  return (
    <Card
      data-testid={testID}
      className={cn(
        "w-full py-10 border border-border bg-surface rounded-card flex flex-col items-center justify-center text-center shadow-none",
        className
      )}
      {...props}
    >
      <Card.Content className="flex flex-col items-center justify-center p-0">
        {content}
      </Card.Content>
    </Card>
  )
}

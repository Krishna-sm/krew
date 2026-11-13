import type { ButtonVariant } from "@krew/ui-shared/button"
import type { EmptyStateMedia } from "@krew/ui-shared/empty-state"
import * as React from "react"

import {
  ErrorIllustration,
  KudosHeartIllustration,
  NotFoundIllustration,
  SignalHuntIllustration,
} from "../../illustration"
import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Card } from "../card"
import { Typography } from "../typography"

export interface EmptyStateActionProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: ButtonVariant
  loading?: boolean
  className?: string
  testID?: string
}

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  media?: EmptyStateMedia
  title: string
  description?: string
  action?: EmptyStateActionProps | React.ReactNode
  variant?: "card" | "transparent"
  testID?: string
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
  if (media === "not-found") return <NotFoundIllustration />
  if (media === "error") return <ErrorIllustration />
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
  ...props
}: EmptyStateProps) {
  const content = (
    <>
      {media ? (
        <div
          className="mx-auto flex w-48 items-center justify-center"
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
          {isActionProps(action) ? (
            <Button
              variant={action.variant ?? "primary"}
              onClick={action.onClick}
              loading={action.loading}
              className={action.className}
              data-testid={action.testID}
            >
              {action.children}
            </Button>
          ) : (
            action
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
          "flex w-full flex-col items-center justify-center border-0 bg-transparent py-10 text-center",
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
        "flex w-full flex-col items-center justify-center rounded-card border border-border bg-surface py-10 text-center shadow-none",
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

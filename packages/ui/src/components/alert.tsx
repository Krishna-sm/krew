import {
  normalizeAlertActionVariant,
  type AlertActionVariant,
} from "@krew/ui-shared/alert"
import * as React from "react"
import { cn } from "../lib/utils"
import { Button, type ButtonProps } from "./button"
import { Modal } from "./modal"

export type { AlertActionVariant }

export interface AlertAction {
  /** Label or content inside the action button */
  children: React.ReactNode
  /** Button style variant; "danger" automatically normalizes to "destructive" */
  variant?: AlertActionVariant
  /** Press handler (web alias for onClick or universal callback) */
  onPress?: () => void | Promise<void>
  /** Click handler */
  onClick?: () => void | Promise<void>
  /** Additional props passed directly to the underlying Button */
  buttonProps?: Partial<ButtonProps>
  /** Optional test attribute */
  "data-testid"?: string
}

export interface AlertProps {
  /** Controls open visibility state */
  open: boolean
  /** Callback fired when the open state changes (dismissed via backdrop, swipe, or escape) */
  onOpenChange: (open: boolean) => void
  /** Optional top graphic: icon, logo, or illustration */
  brand?: React.ReactNode
  /** Alert title or heading */
  title: React.ReactNode
  /** Descriptive body copy */
  description?: React.ReactNode
  /** Action buttons rendered directly below the description without footer borders */
  actions?: AlertAction[]
  /** Allow backdrop click or Escape key to close (default: true) */
  dismissible?: boolean
  /** Optional test identifier */
  "data-testid"?: string
  /** Custom container class name */
  className?: string
}

export function Alert({
  open,
  onOpenChange,
  brand,
  title,
  description,
  actions = [],
  dismissible = true,
  "data-testid": testId = "alert-root",
  className,
}: AlertProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} dismissible={dismissible}>
      <Modal.Backdrop />
      <Modal.Content
        role="alertdialog"
        data-testid={testId}
        className={cn("sm:max-w-md", className)}
      >
        <div className="flex flex-col items-center px-6 pt-6 pb-2 text-center sm:pt-7">
          {brand ? (
            <div
              data-testid="alert-brand"
              className="mb-3 flex items-center justify-center"
            >
              {brand}
            </div>
          ) : null}

          <Modal.Title className="text-center">{title}</Modal.Title>

          {description ? (
            <Modal.Description className="mt-2 text-center">
              {description}
            </Modal.Description>
          ) : null}
        </div>

        {actions.length > 0 ? (
          <div
            data-testid="alert-actions"
            className="flex flex-col-reverse gap-2 px-6 pt-4 pb-6 sm:flex-row sm:justify-end"
          >
            {actions.map((action, index) => {
              const fallback =
                actions.length === 1
                  ? "primary"
                  : index === actions.length - 1
                    ? "primary"
                    : "secondary"
              const variant = normalizeAlertActionVariant(
                action.variant,
                fallback
              )
              const handleClick = () => {
                if (action.onPress) {
                  void action.onPress()
                } else if (action.onClick) {
                  void action.onClick()
                }
              }

              return (
                <Button
                  key={index}
                  variant={variant}
                  data-testid={action["data-testid"] ?? `alert-action-${index}`}
                  onClick={handleClick}
                  {...action.buttonProps}
                >
                  {action.children}
                </Button>
              )
            })}
          </div>
        ) : (
          <div className="pb-4" />
        )}
      </Modal.Content>
    </Modal>
  )
}

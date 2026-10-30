import {
  isDestructiveAlert,
  normalizeAlertActionVariant,
  type AlertActionVariant,
} from "@krew/ui-shared/alert"
import { impactAsync, ImpactFeedbackStyle } from "expo-haptics"
import * as React from "react"
import { View, type StyleProp, type ViewStyle } from "react-native"
import { BottomSheet } from "./bottom-sheet"
import { Button, type ButtonProps } from "./button"
import { Typography } from "./typography"

export type { AlertActionVariant }

export interface AlertAction {
  /** Content rendered inside the action button */
  children: React.ReactNode
  /** Button style variant; "danger" automatically normalizes to "destructive" */
  variant?: AlertActionVariant
  /** Press handler */
  onPress?: () => void | Promise<void>
  /** Additional props passed directly to the underlying Button */
  buttonProps?: Partial<ButtonProps>
  /** Optional testID for this specific action button */
  testID?: string
}

export interface AlertProps {
  /** Controls open visibility state */
  open: boolean
  /** Callback fired when the open state changes (dismissed via backdrop or drag) */
  onOpenChange: (open: boolean) => void
  /** Optional top graphic: icon, logo, or illustration */
  brand?: React.ReactNode
  /** Alert heading */
  title: React.ReactNode
  /** Descriptive body copy */
  description?: React.ReactNode
  /** Action buttons rendered directly below the description without footer borders */
  actions?: AlertAction[]
  /** When false, drag-to-dismiss and backdrop dismissal are disabled (default: true) */
  dismissible?: boolean
  /** Root testID */
  testID?: string
  /** Custom container class name */
  className?: string
  /** Custom container style */
  style?: StyleProp<ViewStyle>
}

export function Alert({
  open,
  onOpenChange,
  brand,
  title,
  description,
  actions = [],
  dismissible = true,
  testID = "alert-root",
  className,
  style,
}: AlertProps) {
  React.useEffect(() => {
    if (open && isDestructiveAlert(actions)) {
      void impactAsync(ImpactFeedbackStyle.Medium)
    }
  }, [open, actions])

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      dismissible={dismissible}
    >
      <BottomSheet.Backdrop dismissible={dismissible} />
      <BottomSheet.Handle />
      <BottomSheet.Body>
        <View
          testID={testID}
          accessibilityRole="alert"
          style={style}
          className={["items-center px-1 pt-1 pb-4", className]
            .filter(Boolean)
            .join(" ")}
        >
          {brand ? (
            <View
              testID="alert-brand"
              className="mb-3 items-center justify-center"
            >
              {brand}
            </View>
          ) : null}

          {typeof title === "string" ? (
            <Typography
              variant="heading-20"
              color="text"
              accessibilityRole="header"
              testID="alert-title"
              className="text-center font-semibold"
            >
              {title}
            </Typography>
          ) : (
            <View testID="alert-title" className="w-full items-center">
              {title}
            </View>
          )}

          {description ? (
            typeof description === "string" ? (
              <Typography
                variant="body-14"
                color="text-muted"
                testID="alert-description"
                className="pt-1.5 text-center"
              >
                {description}
              </Typography>
            ) : (
              <View
                testID="alert-description"
                className="w-full items-center pt-1.5"
              >
                {description}
              </View>
            )
          ) : null}

          {actions.length > 0 ? (
            <View
              testID="alert-actions"
              className={[
                "mt-6 w-full",
                actions.length > 2 ? "flex-col gap-2.5" : "flex-row gap-3",
              ].join(" ")}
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
                const isColumn = actions.length > 2

                return (
                  <Button
                    key={index}
                    variant={variant}
                    testID={action.testID ?? `alert-action-${index}`}
                    className={isColumn ? "w-full" : "flex-1"}
                    onPress={action.onPress}
                    {...action.buttonProps}
                  >
                    {action.children}
                  </Button>
                )
              })}
            </View>
          ) : null}
        </View>
      </BottomSheet.Body>
    </BottomSheet>
  )
}

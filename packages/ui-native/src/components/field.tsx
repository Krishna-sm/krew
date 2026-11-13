import * as React from "react"
import { View, type ViewProps } from "react-native"

import { Icon } from "./icon"
import { Typography } from "./typography"

export interface FieldState {
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

export interface FieldProps extends FieldState, ViewProps {
  id?: string
  className?: string
  children?: React.ReactNode
}

export interface FieldLabelProps {
  optional?: boolean
  required?: boolean
  children?: string
  className?: string
  testID?: string
}

export interface FieldDescriptionProps {
  children?: string
  className?: string
  testID?: string
}

export interface FieldErrorProps {
  children?: string
  className?: string
  testID?: string
}

interface ChildElementProps {
  testID?: string
  accessibilityLabel?: string
  accessibilityHint?: string
  children?: React.ReactNode
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  [key: string]: unknown
}

export function FieldRoot({
  id: _explicitId,
  invalid = false,
  disabled = false,
  readOnly = false,
  required = true,
  className,
  style,
  children,
  ...props
}: FieldProps) {
  // Extract text from children for accessibility attributes
  let childLabelText: string | undefined
  let childDescText: string | undefined
  let childErrorText: string | undefined

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return
    const childType = child.type as { __fieldPart?: string }
    if (child.type === FieldLabel || childType?.__fieldPart === "label") {
      const labelProps = child.props as FieldLabelProps
      if (typeof labelProps.children === "string") {
        childLabelText = labelProps.children
      }
    }
    if (child.type === FieldDescription || childType?.__fieldPart === "desc") {
      const descProps = child.props as FieldDescriptionProps
      if (typeof descProps.children === "string") {
        childDescText = descProps.children
      }
    }
    if (child.type === FieldError || childType?.__fieldPart === "error") {
      const errProps = child.props as FieldErrorProps
      if (typeof errProps.children === "string") {
        childErrorText = errProps.children
      }
    }
  })

  const isOptional = !required

  const combinedClassName = ["w-full flex-col gap-1.5", className]
    .filter(Boolean)
    .join(" ")

  // Map children to pass accessibility & state props directly
  const mappedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return null
    const childType = child.type as {
      __inputPrimitive?: string
      __fieldPart?: string
    }

    if (child.type === FieldLabel || childType?.__fieldPart === "label") {
      return React.cloneElement(child as React.ReactElement<FieldLabelProps>, {
        required: (child.props as FieldLabelProps).required,
        optional: (child.props as FieldLabelProps).optional ?? isOptional,
        testID: (child.props as FieldLabelProps).testID ?? "field-label",
      })
    }

    const childProps = child.props as ChildElementProps

    if (
      childType?.__inputPrimitive === "group" ||
      childType?.__inputPrimitive === "input" ||
      childProps.testID === "input-group" ||
      childProps.testID === "input-field"
    ) {
      const childAccessibilityLabel =
        childProps.accessibilityLabel ??
        (childLabelText
          ? `${childLabelText}${isOptional ? ", optional" : ""}`
          : undefined)
      const childAccessibilityHint =
        childProps.accessibilityHint ??
        (invalid ? childErrorText : childDescText)

      let innerChildren = childProps.children
      if (innerChildren) {
        innerChildren = React.Children.map(innerChildren, (innerChild) => {
          if (!React.isValidElement(innerChild)) return innerChild
          const innerChildType = innerChild.type as {
            __inputPrimitive?: string
          }
          const innerChildProps = innerChild.props as ChildElementProps
          if (
            innerChildType?.__inputPrimitive === "input" ||
            innerChildProps.testID === "input-field"
          ) {
            return React.cloneElement(
              innerChild as React.ReactElement<Record<string, unknown>>,
              {
                invalid: innerChildProps.invalid ?? invalid,
                disabled: innerChildProps.disabled ?? disabled,
                readOnly: innerChildProps.readOnly ?? readOnly,
                accessibilityLabel:
                  innerChildProps.accessibilityLabel ?? childAccessibilityLabel,
                accessibilityHint:
                  innerChildProps.accessibilityHint ?? childAccessibilityHint,
                accessibilityState: {
                  disabled: innerChildProps.disabled ?? disabled,
                },
                editable:
                  !(innerChildProps.disabled ?? disabled) &&
                  !(innerChildProps.readOnly ?? readOnly),
              }
            )
          }
          return innerChild
        })
      }

      const clonedProps: Record<string, unknown> = {
        invalid: childProps.invalid ?? invalid,
        disabled: childProps.disabled ?? disabled,
        readOnly: childProps.readOnly ?? readOnly,
        accessibilityLabel: childAccessibilityLabel,
        accessibilityHint: childAccessibilityHint,
        accessibilityState: { disabled },
      }
      if (childProps.children !== undefined) {
        clonedProps.children = innerChildren
      }

      return React.cloneElement(
        child as React.ReactElement<Record<string, unknown>>,
        clonedProps
      )
    }

    if (child.type === FieldDescription || childType?.__fieldPart === "desc") {
      if (invalid) return null
      return React.cloneElement(
        child as React.ReactElement<FieldDescriptionProps>,
        {
          testID:
            (child.props as FieldDescriptionProps).testID ??
            "field-description",
        }
      )
    }

    if (child.type === FieldError || childType?.__fieldPart === "error") {
      if (!invalid || !(child.props as FieldErrorProps).children) return null
      return React.cloneElement(child as React.ReactElement<FieldErrorProps>, {
        testID: (child.props as FieldErrorProps).testID ?? "field-error",
      })
    }

    return child
  })

  return (
    <View className={combinedClassName} style={style} {...props}>
      {mappedChildren}
    </View>
  )
}
FieldRoot.__fieldPart = "root" as const

export function FieldLabel({
  optional,
  required,
  children,
  className,
  testID = "field-label",
}: FieldLabelProps) {
  const isOptional = Boolean(optional)
  const isRequired = Boolean(required)

  const combinedClassName = [
    "flex-row items-baseline gap-1 select-none",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <View className={combinedClassName} testID={testID}>
      <Typography variant="body-14-medium" color="text">
        {children}
      </Typography>
      {isRequired ? (
        <Typography
          variant="body-14-medium"
          color="status-rejected"
          testID="field-label-required"
        >
          *
        </Typography>
      ) : null}
      {isOptional ? (
        <Typography variant="body-14" color="text-muted">
          (optional)
        </Typography>
      ) : null}
    </View>
  )
}
FieldLabel.__fieldPart = "label" as const

export function FieldDescription({
  children,
  className,
  testID = "field-description",
}: FieldDescriptionProps) {
  if (!children) return null

  return (
    <Typography
      variant="caption-12"
      color="text-muted"
      className={className}
      testID={testID}
    >
      {children}
    </Typography>
  )
}
FieldDescription.__fieldPart = "desc" as const

export function FieldError({
  children,
  className,
  testID = "field-error",
}: FieldErrorProps) {
  if (!children) return null

  const combinedClassName = ["flex-row items-center gap-1.5", className]
    .filter(Boolean)
    .join(" ")

  return (
    <View className={combinedClassName} testID={testID}>
      <Icon
        name="WarningCircle"
        size={16}
        color="status-rejected"
        aria-hidden={true}
      />
      <Typography variant="caption-12-medium" color="status-rejected">
        {children}
      </Typography>
    </View>
  )
}
FieldError.__fieldPart = "error" as const

export type FieldComponent = typeof FieldRoot & {
  Label: typeof FieldLabel
  Description: typeof FieldDescription
  Error: typeof FieldError
}

export const Field: FieldComponent = Object.assign(FieldRoot, {
  Label: FieldLabel,
  Description: FieldDescription,
  Error: FieldError,
})

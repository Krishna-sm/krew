import * as React from "react"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Typography } from "./typography"

export interface FieldState {
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

export interface FieldContextValue extends Required<FieldState> {
  controlId: string
  labelId: string
  descriptionId: string | undefined
  errorId: string | undefined
  register: (part: "description" | "error") => () => void
}

export const FieldContext = React.createContext<FieldContextValue | null>(null)

export function useField(): FieldContextValue | null {
  return React.useContext(FieldContext)
}

export interface FieldProps
  extends FieldState, React.HTMLAttributes<HTMLDivElement> {
  id?: string
  children?: React.ReactNode
}

export function FieldRoot({
  id: explicitId,
  invalid = false,
  disabled = false,
  readOnly = false,
  required = true,
  className,
  children,
  ...props
}: FieldProps) {
  const generatedId = React.useId()
  const baseId = explicitId ?? generatedId
  const controlId = explicitId ?? `${baseId}-control`
  const labelId = `${baseId}-label`
  const descriptionIdCandidate = `${baseId}-desc`
  const errorIdCandidate = `${baseId}-error`

  const [hasDescription, setHasDescription] = React.useState(false)
  const [hasError, setHasError] = React.useState(false)

  // Detect in children for SSR/renderToString compatibility
  let detectedDescription = false
  let detectedError = false

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return
    if (child.type === FieldDescription) {
      if ((child.props as FieldDescriptionProps).children) {
        detectedDescription = true
      }
    }
    if (child.type === FieldError) {
      if ((child.props as FieldErrorProps).children) {
        detectedError = true
      }
    }
  })

  const register = React.useCallback((part: "description" | "error") => {
    if (part === "description") {
      setHasDescription(true)
      return () => setHasDescription(false)
    }
    setHasError(true)
    return () => setHasError(false)
  }, [])

  const isErrorVisible = Boolean(invalid && (detectedError || hasError))
  const isDescVisible =
    !isErrorVisible && (detectedDescription || hasDescription)
  const descriptionId = isDescVisible ? descriptionIdCandidate : undefined
  const errorId = isErrorVisible ? errorIdCandidate : undefined

  const contextValue = React.useMemo<FieldContextValue>(
    () => ({
      controlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      disabled,
      readOnly,
      required,
      register,
    }),
    [
      controlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      disabled,
      readOnly,
      required,
      register,
    ]
  )

  return (
    <FieldContext.Provider value={contextValue}>
      <div className={cn("flex w-full flex-col gap-1.5", className)} {...props}>
        {children}
      </div>
    </FieldContext.Provider>
  )
}

export interface FieldLabelProps extends Omit<
  React.LabelHTMLAttributes<HTMLLabelElement>,
  "color"
> {
  optional?: boolean
  children?: React.ReactNode
}

export function FieldLabel({
  className,
  children,
  optional,
  htmlFor,
  id,
  ...props
}: FieldLabelProps) {
  const field = useField()
  const resolvedHtmlFor = htmlFor ?? field?.controlId
  const resolvedId = id ?? field?.labelId
  const isOptional = optional ?? (field ? !field.required : false)

  return (
    <label
      htmlFor={resolvedHtmlFor}
      id={resolvedId}
      className={cn(
        "inline-flex select-none items-center gap-1 cursor-pointer",
        field?.disabled && "cursor-not-allowed opacity-50",
        className
      )}
      {...props}
    >
      <Typography as="span" variant="body-14-medium" color="text">
        {children}
      </Typography>
      {isOptional ? (
        <Typography as="span" variant="body-14" color="text-muted">
          {" "}
          (optional)
        </Typography>
      ) : null}
    </label>
  )
}

export interface FieldDescriptionProps extends Omit<
  React.HTMLAttributes<HTMLParagraphElement>,
  "color"
> {
  children?: React.ReactNode
}

export function FieldDescription({
  className,
  children,
  id,
  ...props
}: FieldDescriptionProps) {
  const field = useField()
  const hasContent = Boolean(children)

  React.useEffect(() => {
    if (!hasContent) return
    return field?.register("description")
  }, [field, hasContent])

  if (field?.errorId || !hasContent) {
    return null
  }

  return (
    <Typography
      as="p"
      id={id ?? field?.descriptionId}
      variant="caption-12"
      color="text-muted"
      className={cn("mt-0", className)}
      {...props}
    >
      {children}
    </Typography>
  )
}

export interface FieldErrorProps extends Omit<
  React.HTMLAttributes<HTMLParagraphElement>,
  "color"
> {
  announce?: boolean
  children?: React.ReactNode
}

export function FieldError({
  className,
  children,
  announce = false,
  id,
  ...props
}: FieldErrorProps) {
  const field = useField()
  const hasContent = Boolean(children)

  React.useEffect(() => {
    if (!hasContent) return
    return field?.register("error")
  }, [field, hasContent])

  if (!hasContent) {
    return null
  }

  if (field && !field.invalid) {
    return null
  }

  return (
    <Typography
      as="p"
      id={id ?? field?.errorId}
      role={announce ? "alert" : undefined}
      variant="caption-12-medium"
      color="status-rejected"
      className={cn("mt-0 flex items-center gap-1.5", className)}
      {...props}
    >
      <Icon
        name="WarningCircle"
        size={16}
        color="status-rejected"
        aria-hidden={true}
      />
      {children}
    </Typography>
  )
}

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

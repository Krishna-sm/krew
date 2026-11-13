"use client"

import * as React from "react"
import { useDropzone, type Accept, type FileRejection } from "react-dropzone"

import { useField } from "../../hooks/use-field"
import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Icon } from "../icon"
import { Image } from "../image"
import { Typography } from "../typography"

export interface DocumentPickerProps {
  value?: string | null
  onChange?: (dataUrl: string | null, file?: File | null) => void
  accept?: Accept
  maxSize?: number
  disabled?: boolean
  invalid?: boolean
  title?: string
  subtitle?: string
  className?: string
  id?: string
  name?: string
  "aria-label"?: string
  onError?: (rejections: FileRejection[]) => void
}

const DEFAULT_IMAGE_ACCEPT: Accept = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
}

export function DocumentPicker({
  value,
  onChange,
  accept = DEFAULT_IMAGE_ACCEPT,
  maxSize = 5 * 1024 * 1024,
  disabled,
  invalid,
  title = "Drop an image here, or click to browse",
  subtitle = "PNG, JPG, WEBP, or GIF up to 5MB",
  className,
  id,
  name,
  "aria-label": ariaLabel = "Document and image picker",
  onError,
}: DocumentPickerProps) {
  const field = useField()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const controlId = id ?? field?.controlId

  const onDrop = React.useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) {
        onError?.(fileRejections)
        return
      }
      const file = acceptedFiles[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        onChange?.(result, file)
      }
      reader.readAsDataURL(file)
    },
    [onChange, onError]
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      accept,
      maxSize,
      maxFiles: 1,
      disabled: isDisabled,
    })

  const handleRemove = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onChange?.(null, null)
    },
    [onChange]
  )

  if (value) {
    return (
      <div
        className={cn(
          "relative flex items-center gap-4 rounded-card border bg-surface p-3 transition-colors",
          isInvalid ? "border-status-rejected" : "border-border",
          className
        )}
        data-testid="document-picker-preview"
      >
        <div className="bg-surface-muted relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-border">
          <Image src={value} alt="Uploaded preview" fill fit="cover" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <Typography
            as="span"
            variant="body-14-medium"
            color="text"
            className="truncate"
          >
            Image selected
          </Typography>
          <Typography as="span" variant="caption-12" color="text-muted">
            Ready to upload
          </Typography>
        </div>
        {!isDisabled && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRemove}
            aria-label="Remove image"
            data-testid="document-picker-remove"
            className="text-text-muted hover:text-status-rejected"
          >
            <Icon name="X" size="sm" color="text-muted" />
          </Button>
        )}
      </div>
    )
  }

  return (
    <div
      {...getRootProps()}
      id={controlId}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed p-6 text-center transition-colors select-none",
        isDragActive && !isDragReject && "border-brand bg-brand/5",
        isDragReject && "border-status-rejected bg-status-rejected/5",
        !isDragActive &&
          (isInvalid
            ? "border-status-rejected bg-status-rejected/5 hover:border-status-rejected"
            : "hover:bg-surface-muted/30 border-border bg-surface hover:border-brand/50"),
        isDisabled && "cursor-not-allowed opacity-50",
        className
      )}
      data-testid="document-picker-dropzone"
      aria-label={ariaLabel}
    >
      <input {...getInputProps({ name })} />
      <div className="bg-surface-muted flex h-10 w-10 items-center justify-center rounded-full text-text-muted">
        <Icon name="Plus" size="md" color="text-muted" />
      </div>
      <div className="flex flex-col gap-0.5">
        <Typography as="span" variant="body-14-medium" color="text">
          {isDragActive
            ? isDragReject
              ? "Unsupported file type"
              : "Drop the image here"
            : title}
        </Typography>
        {subtitle && (
          <Typography as="span" variant="caption-12" color="text-muted">
            {subtitle}
          </Typography>
        )}
      </div>
    </div>
  )
}

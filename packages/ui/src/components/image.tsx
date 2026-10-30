"use client"

import {
  IMAGE_FITS,
  IMAGE_RADII,
  type ImageFit,
  type ImageRadius,
} from "@krew/ui-shared/image"
import * as React from "react"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { imageLoadReducer, initialImageState } from "./image-state"
import { Skeleton } from "./skeleton"

export { IMAGE_FITS, IMAGE_RADII }
export type { ImageFit, ImageRadius }

export interface ImageComponentProps {
  ref: React.Ref<HTMLImageElement>
  src: string
  alt: string
  sizes: string
  priority: boolean
  className: string
  onLoad: React.ReactEventHandler<HTMLImageElement>
  onError: React.ReactEventHandler<HTMLImageElement>
}

type ImageLayout =
  | { width: number; height: number; aspectRatio?: never; fill?: never }
  | { aspectRatio: number; width?: number; height?: never; fill?: never }
  | { fill: true; width?: never; height?: never; aspectRatio?: never }

export type ImageProps = ImageLayout & {
  src: string | null | undefined
  alt: string
  fit?: ImageFit
  radius?: ImageRadius
  priority?: boolean
  placeholder?: React.ReactNode
  errorFallback?:
    React.ReactNode | ((context: { retry: () => void }) => React.ReactNode)
  onLoad?: () => void
  onError?: (error: unknown) => void
  className?: string
  testID?: string
}

const RADIUS_CLASSES: Record<ImageRadius, string> = {
  none: "rounded-none",
  button: "rounded-button",
  card: "rounded-card",
  sheet: "rounded-sheet",
  chip: "rounded-chip",
}

const FIT_CLASSES: Record<ImageFit, string> = {
  cover: "object-cover",
  contain: "object-contain",
}

function DefaultImage({
  ref,
  priority,
  sizes: _sizes,
  ...props
}: ImageComponentProps) {
  return (
    <img
      ref={ref}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      {...props}
    />
  )
}

const ImageComponentContext =
  React.createContext<React.ComponentType<ImageComponentProps>>(DefaultImage)

export interface ImageProviderProps {
  component: React.ComponentType<ImageComponentProps>
  children: React.ReactNode
}

export function ImageProvider({ component, children }: ImageProviderProps) {
  return (
    <ImageComponentContext value={component}>{children}</ImageComponentContext>
  )
}

export function Image(props: ImageProps) {
  return <ImageFrame key={props.src ?? ""} {...props} />
}

function ImageFrame({
  src,
  alt,
  width,
  height,
  aspectRatio,
  fill,
  fit = "cover",
  radius = "none",
  priority = false,
  placeholder = (
    <Skeleton variant="rectangular" radius="none" className="size-full" />
  ),
  errorFallback,
  onLoad,
  onError,
  className,
  testID,
}: ImageProps) {
  const ImageComponent = React.useContext(ImageComponentContext)
  const [state, dispatch] = React.useReducer(
    imageLoadReducer,
    Boolean(src),
    initialImageState
  )
  const retry = React.useCallback(() => dispatch({ type: "retry" }), [])

  const handleLoad = () => {
    if (state.status !== "loading") return
    dispatch({ type: "load" })
    onLoad?.()
  }

  const handleError = (error: unknown) => {
    if (state.status !== "loading") return
    dispatch({ type: "fail" })
    onError?.(error)
  }

  const syncWithBrowserCache = (img: HTMLImageElement | null) => {
    if (!img?.complete) return
    if (img.naturalWidth > 0) handleLoad()
    else handleError(new Error(`Image failed to load: ${img.currentSrc}`))
  }

  return (
    <div
      data-testid={testID}
      className={cn(
        fill ? "absolute inset-0" : "relative",
        "overflow-hidden",
        aspectRatio !== undefined && width === undefined && "w-full",
        RADIUS_CLASSES[radius],
        className
      )}
      style={fill ? undefined : { width, height, aspectRatio }}
    >
      {src && state.status !== "error" && (
        <ImageComponent
          key={state.attempt}
          ref={syncWithBrowserCache}
          src={src}
          alt={alt}
          sizes={width ? `${width}px` : "100vw"}
          priority={priority}
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-150 motion-reduce:transition-none",
            FIT_CLASSES[fit],
            state.status === "loaded" ? "opacity-100" : "opacity-0"
          )}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
      {state.status === "loading" && placeholder !== null && (
        <div aria-hidden="true" className="absolute inset-0">
          {placeholder}
        </div>
      )}
      {state.status === "error" && (
        <ImageError alt={alt} errorFallback={errorFallback} retry={retry} />
      )}
    </div>
  )
}

function ImageError({
  alt,
  errorFallback,
  retry,
}: Pick<ImageProps, "alt" | "errorFallback"> & { retry: () => void }) {
  const label = alt ? `${alt} (failed to load)` : undefined
  const custom =
    typeof errorFallback === "function"
      ? errorFallback({ retry })
      : errorFallback

  if (custom === null) return null

  if (custom === undefined) {
    return (
      <div
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className="absolute inset-0 flex items-center justify-center bg-bg"
      >
        <Icon name="ImageBroken" color="text-muted" />
      </div>
    )
  }

  return (
    <div
      role={label ? "group" : undefined}
      aria-label={label}
      className="absolute inset-0 flex items-center justify-center bg-bg"
    >
      {custom}
    </div>
  )
}

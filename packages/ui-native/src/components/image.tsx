import {
  IMAGE_FITS,
  IMAGE_RADII,
  type ImageFit,
  type ImageRadius,
} from "@krew/ui-shared/image"
import { Image as ExpoImage } from "expo-image"
import * as React from "react"
import { StyleSheet, View } from "react-native"
import { useReducedMotion } from "../hooks/use-reduced-motion"
import { Icon } from "./icon"
import {
  hasImageSource,
  imageLoadReducer,
  initialImageState,
  type ImageSource,
} from "./image-state"
import { Skeleton } from "./skeleton"

export { IMAGE_FITS, IMAGE_RADII }
export type { ImageFit, ImageRadius, ImageSource }

type ImageLayout =
  | { width: number; height: number; aspectRatio?: never; fill?: never }
  | { aspectRatio: number; width?: number; height?: never; fill?: never }
  | { fill: true; width?: never; height?: never; aspectRatio?: never }

export type ImageProps = ImageLayout & {
  src: ImageSource | null | undefined
  alt: string
  fit?: ImageFit
  radius?: ImageRadius
  priority?: boolean
  placeholder?: React.ReactNode
  errorFallback?:
    React.ReactNode | ((context: { retry: () => void }) => React.ReactNode)
  onLoad?: () => void
  onError?: (error: unknown) => void
  recyclingKey?: string
  className?: string
  testID?: string
}

const IMAGE_RADIUS_CLASSES: Record<ImageRadius, string> = {
  none: "rounded-none",
  button: "rounded-button",
  card: "rounded-card",
  sheet: "rounded-sheet",
  chip: "rounded-chip",
}

const IMAGE_FADE_MS = 150

const loadedUris = new Set<string>()

export function Image(props: ImageProps) {
  return <ImageFrame key={String(props.src ?? "")} {...props} />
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
    <Skeleton variant="rectangular" radius="none" width="100%" height="100%" />
  ),
  errorFallback,
  onLoad,
  onError,
  recyclingKey,
  className,
  testID = "image",
}: ImageProps) {
  const reducedMotion = useReducedMotion()
  const [state, dispatch] = React.useReducer(imageLoadReducer, src, (source) =>
    initialImageState(source, loadedUris)
  )
  const [startedLoaded] = React.useState(state.status === "loaded")
  const retry = React.useCallback(() => dispatch({ type: "retry" }), [])

  const handleLoad = () => {
    if (state.status !== "loading") return
    if (typeof src === "string") loadedUris.add(src)
    dispatch({ type: "load" })
    onLoad?.()
  }

  const handleError = (error: unknown) => {
    if (state.status !== "loading") return
    dispatch({ type: "fail" })
    onError?.(error)
  }

  const frameClassName = [
    fill ? "absolute inset-0" : "relative",
    "overflow-hidden",
    aspectRatio !== undefined && width === undefined && "w-full",
    IMAGE_RADIUS_CLASSES[radius],
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <View
      testID={testID}
      className={frameClassName}
      style={fill ? undefined : { width, height, aspectRatio }}
    >
      {hasImageSource(src) && state.status !== "error" && (
        <ExpoImage
          key={state.attempt}
          testID={`${testID}-source`}
          source={src}
          style={StyleSheet.absoluteFill}
          contentFit={fit}
          transition={reducedMotion || startedLoaded ? 0 : IMAGE_FADE_MS}
          priority={priority ? "high" : "low"}
          recyclingKey={recyclingKey}
          accessibilityIgnoresInvertColors
          accessible={Boolean(alt)}
          accessibilityLabel={alt || undefined}
          onLoad={handleLoad}
          onError={(event) => handleError(new Error(event.error))}
        />
      )}
      {state.status === "loading" && placeholder !== null && (
        <View
          testID={`${testID}-placeholder`}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={StyleSheet.absoluteFill}
        >
          {placeholder}
        </View>
      )}
      {state.status === "error" && (
        <ImageError
          alt={alt}
          errorFallback={errorFallback}
          retry={retry}
          testID={`${testID}-error`}
        />
      )}
    </View>
  )
}

function ImageError({
  alt,
  errorFallback,
  retry,
  testID,
}: Pick<ImageProps, "alt" | "errorFallback"> & {
  retry: () => void
  testID: string
}) {
  const label = alt ? `${alt} (failed to load)` : undefined
  const custom =
    typeof errorFallback === "function"
      ? errorFallback({ retry })
      : errorFallback

  if (custom === null) return null

  if (custom === undefined) {
    return (
      <View
        testID={testID}
        accessible={Boolean(label)}
        accessibilityRole={label ? "image" : undefined}
        accessibilityLabel={label}
        importantForAccessibility={label ? "yes" : "no-hide-descendants"}
        className="absolute inset-0 items-center justify-center bg-bg"
      >
        <Icon name="ImageBroken" color="text-muted" />
      </View>
    )
  }

  return (
    <View
      testID={testID}
      className="absolute inset-0 items-center justify-center bg-bg"
    >
      {custom}
    </View>
  )
}

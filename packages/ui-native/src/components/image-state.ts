import {
  imageLoadReducer,
  type ImageLoadEvent,
  type ImageLoadState,
} from "@krew/ui-shared/image"

export { imageLoadReducer }
export type { ImageLoadEvent, ImageLoadState }

export type ImageSource = string | number

export function hasImageSource(
  src: ImageSource | null | undefined
): src is ImageSource {
  return src !== null && src !== undefined && src !== ""
}

export function initialImageState(
  src: ImageSource | null | undefined,
  loadedUris: ReadonlySet<string>
): ImageLoadState {
  if (!hasImageSource(src))
    return { status: "error", attempt: 0, cause: "empty" }
  if (typeof src === "string" && loadedUris.has(src)) {
    return { status: "loaded", attempt: 0 }
  }
  return { status: "loading", attempt: 0 }
}

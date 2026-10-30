import {
  imageLoadReducer,
  type ImageLoadEvent,
  type ImageLoadState,
} from "@krew/ui-shared/image"

export { imageLoadReducer }
export type { ImageLoadEvent, ImageLoadState }

export function initialImageState(hasSrc: boolean): ImageLoadState {
  return hasSrc
    ? { status: "loading", attempt: 0 }
    : { status: "error", attempt: 0, cause: "empty" }
}

export type ImageSource = string | number

export type ImageLoadState =
  | { status: "loading"; attempt: number }
  | { status: "loaded"; attempt: number }
  | { status: "error"; attempt: number; cause: "empty" | "failed" }

export type ImageLoadEvent =
  { type: "load" } | { type: "fail" } | { type: "retry" }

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

export function imageLoadReducer(
  state: ImageLoadState,
  event: ImageLoadEvent
): ImageLoadState {
  switch (event.type) {
    case "load":
      return state.status === "loading"
        ? { status: "loaded", attempt: state.attempt }
        : state
    case "fail":
      return state.status === "loading"
        ? { status: "error", attempt: state.attempt, cause: "failed" }
        : state
    case "retry":
      return state.status === "error" && state.cause === "failed"
        ? { status: "loading", attempt: state.attempt + 1 }
        : state
  }
}

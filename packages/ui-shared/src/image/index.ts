export type ImageRadius = "none" | "button" | "card" | "sheet" | "chip"
export type ImageFit = "cover" | "contain"

export const IMAGE_RADII = [
  "none",
  "button",
  "card",
  "sheet",
  "chip",
] as const satisfies readonly ImageRadius[]

export const IMAGE_FITS = [
  "cover",
  "contain",
] as const satisfies readonly ImageFit[]

export type ImageLoadState =
  | { status: "loading"; attempt: number }
  | { status: "loaded"; attempt: number }
  | { status: "error"; attempt: number; cause: "empty" | "failed" }

export type ImageLoadEvent =
  | { type: "load" }
  | { type: "fail" }
  | { type: "retry" }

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

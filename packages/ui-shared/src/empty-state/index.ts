export const EmptyStateMedia = {
  NotFound: "not-found",
  Error: "error",
  Offline: "offline",
  Empty: "empty",
} as const

export type EmptyStateMedia =
  (typeof EmptyStateMedia)[keyof typeof EmptyStateMedia]

export const EMPTY_STATE_MEDIA = [
  EmptyStateMedia.NotFound,
  EmptyStateMedia.Error,
  EmptyStateMedia.Offline,
  EmptyStateMedia.Empty,
] as const satisfies readonly EmptyStateMedia[]

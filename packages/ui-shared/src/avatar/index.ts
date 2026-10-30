export type AvatarSize = "xs" | "sm" | "md" | "lg"

export const AVATAR_SIZES: Record<AvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 64,
}

const segmenter =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter()
    : null

export function firstGrapheme(word: string): string {
  if (!segmenter) return Array.from(word)[0] ?? ""
  for (const { segment } of segmenter.segment(word)) return segment
  return ""
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]
  if (!first) return ""
  const last = words.length > 1 ? words[words.length - 1] : undefined
  return (
    firstGrapheme(first) + (last ? firstGrapheme(last) : "")
  ).toLocaleUpperCase()
}

export function formatAvatarGroupLabel(
  label: string | undefined,
  names: string[],
  overflow: number
): string {
  const listed =
    names.length > 1 && overflow === 0
      ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
      : names.join(", ")
  const people =
    overflow > 0
      ? [listed, `${overflow} more`].filter(Boolean).join(" and ")
      : listed
  return label ? `${label}: ${people}` : people
}

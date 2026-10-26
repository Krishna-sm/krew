import * as React from "react"
import { View } from "react-native"
import { Icon } from "./icon"
import { Image, type ImageSource } from "./image"
import { Typography, type TypographyVariant } from "./typography"

export type AvatarSize = "xs" | "sm" | "md" | "lg"

export const AVATAR_SIZES: Record<AvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 64,
}

const INITIALS_VARIANTS: Record<AvatarSize, TypographyVariant> = {
  xs: "caption-12-medium",
  sm: "caption-12-medium",
  md: "body-14-medium",
  lg: "heading-20",
}

const segmenter =
  typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null

function firstGrapheme(word: string): string {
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

const AvatarGroupContext = React.createContext<{ size: AvatarSize } | null>(
  null
)

export interface AvatarProps {
  src?: ImageSource | null
  name?: string
  size?: AvatarSize
  fallback?: React.ReactNode
  decorative?: boolean
  recyclingKey?: string
  className?: string
  testID?: string
}

function AvatarInitials({ name, size }: { name?: string; size: AvatarSize }) {
  const initials = name ? getInitials(name) : ""
  return (
    <View
      testID="avatar-fallback"
      className="h-full w-full items-center justify-center bg-brand-soft"
    >
      {initials ? (
        <Typography variant={INITIALS_VARIANTS[size]} color="brand-text">
          {initials}
        </Typography>
      ) : (
        <Icon
          name="User"
          size={Math.round(AVATAR_SIZES[size] / 2)}
          color="brand-text"
        />
      )}
    </View>
  )
}

export function Avatar({
  src,
  name,
  size,
  fallback,
  decorative = false,
  recyclingKey,
  className,
  testID = "avatar",
}: AvatarProps) {
  const group = React.useContext(AvatarGroupContext)
  const resolvedSize = group?.size ?? size ?? "md"
  const px = AVATAR_SIZES[resolvedSize]
  const label = decorative || group ? undefined : name
  const content = fallback ?? <AvatarInitials name={name} size={resolvedSize} />

  return (
    <View
      testID={testID}
      accessible={Boolean(label)}
      accessibilityRole={label ? "image" : undefined}
      accessibilityLabel={label}
      importantForAccessibility={label ? "yes" : "no-hide-descendants"}
      className={[
        "relative overflow-hidden rounded-chip border border-border bg-brand-soft",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ width: px, height: px }}
    >
      <Image
        fill
        src={src}
        alt=""
        radius="chip"
        placeholder={content}
        errorFallback={content}
        recyclingKey={recyclingKey}
      />
    </View>
  )
}

export interface AvatarGroupProps {
  children: React.ReactNode
  max?: number
  size?: AvatarSize
  label?: string
  className?: string
  testID?: string
}

export function AvatarGroup({
  children,
  max,
  size = "md",
  label,
  className,
  testID = "avatar-group",
}: AvatarGroupProps) {
  const avatars = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<AvatarProps> =>
      React.isValidElement(child)
  )
  const visible = max === undefined ? avatars : avatars.slice(0, max)
  const overflow = avatars.length - visible.length
  const names = visible.flatMap((avatar) =>
    avatar.props.name ? [avatar.props.name] : []
  )
  const px = AVATAR_SIZES[size]

  return (
    <AvatarGroupContext value={{ size }}>
      <View
        testID={testID}
        accessible
        accessibilityLabel={formatAvatarGroupLabel(label, names, overflow)}
        className={["flex-row items-center", className]
          .filter(Boolean)
          .join(" ")}
      >
        {visible.map((avatar, index) => (
          <View
            key={avatar.key ?? index}
            className={[
              "rounded-chip bg-surface p-[1.5px]",
              index > 0 && "-ml-2",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {avatar}
          </View>
        ))}
        {overflow > 0 && (
          <View
            testID={`${testID}-overflow`}
            className="-ml-2 rounded-chip bg-surface p-[1.5px]"
          >
            <View
              className="items-center justify-center rounded-chip bg-status-holiday-bg"
              style={{ width: px, height: px }}
            >
              <Typography variant={INITIALS_VARIANTS[size]} color="text-muted">
                +{overflow}
              </Typography>
            </View>
          </View>
        )}
      </View>
    </AvatarGroupContext>
  )
}

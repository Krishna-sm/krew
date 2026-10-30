import {
  AVATAR_SIZES,
  type AvatarSize,
  formatAvatarGroupLabel,
  getInitials,
} from "@krew/ui-shared/avatar"
import * as React from "react"
import { View } from "react-native"
import { Icon } from "./icon"
import { Image, type ImageSource } from "./image"
import { Typography, type TypographyVariant } from "./typography"

export { AVATAR_SIZES, formatAvatarGroupLabel, getInitials }
export type { AvatarSize }

const INITIALS_VARIANTS: Record<AvatarSize, TypographyVariant> = {
  xs: "caption-12-medium",
  sm: "caption-12-medium",
  md: "body-14-medium",
  lg: "heading-20",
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

"use client"

import {
  Avatar as BaseAvatar,
  AvatarGroup as BaseAvatarGroup,
  type AvatarGroupProps,
  type AvatarProps,
} from "@krew/ui/components/avatar"

import { NextImageProvider } from "./image"

export function Avatar(props: AvatarProps) {
  return (
    <NextImageProvider>
      <BaseAvatar {...props} />
    </NextImageProvider>
  )
}

export function AvatarGroup(props: AvatarGroupProps) {
  return (
    <NextImageProvider>
      <BaseAvatarGroup {...props} />
    </NextImageProvider>
  )
}

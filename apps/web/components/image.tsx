"use client"

import {
  Image as BaseImage,
  ImageProvider,
  type ImageComponentProps,
  type ImageProps,
} from "@krew/ui/components/image"
import NextImage from "next/image"
import type React from "react"

function OptimizedImage({ priority, ...props }: ImageComponentProps) {
  return <NextImage fill preload={priority} {...props} />
}

export function NextImageProvider({ children }: { children: React.ReactNode }) {
  return <ImageProvider component={OptimizedImage}>{children}</ImageProvider>
}

export function Image(props: ImageProps) {
  return (
    <NextImageProvider>
      <BaseImage {...props} />
    </NextImageProvider>
  )
}

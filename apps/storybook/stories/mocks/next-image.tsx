import React from "react"

export interface MockNextImageProps extends Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  "src"
> {
  fill?: boolean
  priority?: boolean
  preload?: boolean
  src: string | { src: string }
}

export default function MockNextImage({
  src,
  alt = "",
  fill: _fill,
  priority: _priority,
  preload: _preload,
  ...props
}: MockNextImageProps) {
  const resolvedSrc =
    typeof src === "object" && src !== null && "src" in src
      ? (src.src as string)
      : (src as string)
  return React.createElement("img", {
    src: resolvedSrc,
    alt,
    ...props,
  })
}

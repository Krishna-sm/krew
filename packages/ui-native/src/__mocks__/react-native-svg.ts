import * as React from "react"

function createSvgMock(name: string) {
  return function MockSvgComponent(props: Record<string, unknown>) {
    return React.createElement(name, props)
  }
}

export const Svg = createSvgMock("Svg")
export const Path = createSvgMock("Path")
export const Circle = createSvgMock("Circle")
export const Rect = createSvgMock("Rect")
export const Line = createSvgMock("Line")
export const Polyline = createSvgMock("Polyline")
export const Polygon = createSvgMock("Polygon")
export const G = createSvgMock("G")
export const Defs = createSvgMock("Defs")
export const LinearGradient = createSvgMock("LinearGradient")
export const Stop = createSvgMock("Stop")
export const Ellipse = createSvgMock("Ellipse")
export const ClipPath = createSvgMock("ClipPath")

export default Svg

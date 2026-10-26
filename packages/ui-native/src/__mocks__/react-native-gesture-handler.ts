import type * as React from "react"

export interface PanEndEvent {
  translationX: number
  velocityX: number
}

export interface MockPanGesture {
  config: Record<string, unknown>
  onEndHandler?: (event: PanEndEvent) => void
  onUpdateHandler?: (event: { translationX: number }) => void
  activeOffsetX: (value: unknown) => MockPanGesture
  failOffsetY: (value: unknown) => MockPanGesture
  onUpdate: (
    handler: (event: { translationX: number }) => void
  ) => MockPanGesture
  onEnd: (handler: (event: PanEndEvent) => void) => MockPanGesture
}

function pan(): MockPanGesture {
  const gesture: MockPanGesture = {
    config: {},
    activeOffsetX: (value) => {
      gesture.config.activeOffsetX = value
      return gesture
    },
    failOffsetY: (value) => {
      gesture.config.failOffsetY = value
      return gesture
    },
    onUpdate: (handler) => {
      gesture.onUpdateHandler = handler
      return gesture
    },
    onEnd: (handler) => {
      gesture.onEndHandler = handler
      return gesture
    },
  }
  return gesture
}

export const Gesture = { Pan: pan }

export function GestureDetector({
  children,
}: {
  gesture: MockPanGesture
  children: React.ReactNode
}) {
  return children
}

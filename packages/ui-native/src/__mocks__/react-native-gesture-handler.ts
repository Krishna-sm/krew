import type * as React from "react"

export interface PanEvent {
  translationX?: number
  translationY?: number
  velocityX?: number
  velocityY?: number
}

export interface TapEvent {
  y: number
}

type Handler<E> = (event: E) => void

export interface MockPanGesture {
  config: Record<string, unknown>
  onStartHandler?: () => void
  onUpdateHandler?: Handler<PanEvent>
  onEndHandler?: Handler<PanEvent>
  enabled: (enabled?: boolean) => MockPanGesture
  activeOffsetX: (value: unknown) => MockPanGesture
  activeOffsetY: (value: unknown) => MockPanGesture
  failOffsetY: (value: unknown) => MockPanGesture
  onStart: (handler: () => void) => MockPanGesture
  onUpdate: (handler: Handler<PanEvent>) => MockPanGesture
  onEnd: (handler: Handler<PanEvent>) => MockPanGesture
}

export interface MockTapGesture {
  config: Record<string, unknown>
  onEndHandler?: Handler<TapEvent>
  enabled: (enabled?: boolean) => MockTapGesture
  onEnd: (handler: Handler<TapEvent>) => MockTapGesture
}

export interface MockRaceGesture {
  gestures: [MockPanGesture, MockTapGesture]
}

function pan(): MockPanGesture {
  const gesture: MockPanGesture = {
    config: {},
    enabled: (enabled = true) => {
      gesture.config.enabled = enabled
      return gesture
    },
    activeOffsetX: (value) => {
      gesture.config.activeOffsetX = value
      return gesture
    },
    activeOffsetY: (value) => {
      gesture.config.activeOffsetY = value
      return gesture
    },
    failOffsetY: (value) => {
      gesture.config.failOffsetY = value
      return gesture
    },
    onStart: (handler) => {
      gesture.onStartHandler = handler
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

function tap(): MockTapGesture {
  const gesture: MockTapGesture = {
    config: {},
    enabled: (enabled = true) => {
      gesture.config.enabled = enabled
      return gesture
    },
    onEnd: (handler) => {
      gesture.onEndHandler = handler
      return gesture
    },
  }
  return gesture
}

export const Gesture = {
  Pan: pan,
  Tap: tap,
  Race: (
    panGesture: MockPanGesture,
    tapGesture: MockTapGesture
  ): MockRaceGesture => ({
    gestures: [panGesture, tapGesture],
  }),
}

export function GestureDetector({
  children,
}: {
  gesture: unknown
  children: React.ReactNode
}) {
  return children
}

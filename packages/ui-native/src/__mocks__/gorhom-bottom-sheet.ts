import * as React from "react"

export const ANIMATION_SOURCE = { GESTURE: 2 } as const

const host = (name: string) => (props: Record<string, unknown>) =>
  React.createElement(name, props)

export const BottomSheetModal = host("GorhomBottomSheetModal")
export const BottomSheetBackdrop = host("GorhomBackdrop")
export const BottomSheetFooter = host("GorhomFooter")
export const BottomSheetScrollView = host("GorhomScrollView")
export const BottomSheetTextInput = host("GorhomTextInput")

export const useBottomSheetSpringConfigs = (config: object) => ({
  type: "spring",
  ...config,
})
export const useBottomSheetTimingConfigs = (config: object) => ({
  type: "timing",
  ...config,
})
export const useGestureEventsHandlersDefault = () => ({
  handleOnStart: () => {},
  handleOnChange: () => {},
  handleOnEnd: (...args: unknown[]) => internal.defaultOnEnd(...args),
  handleOnFinalize: () => {},
})
export const internal = {
  animatedPosition: { value: 0 },
  enablePanDownToClose: true,
  detents: { detents: [600, 400, 80], closedDetentPosition: 800 },
  animatedDetentsState: { get: () => internal.detents },
  animateToPosition: (() => {}) as (...args: unknown[]) => void,
  defaultOnEnd: (() => {}) as (...args: unknown[]) => void,
  insideSheet: false,
}

export function useBottomSheetInternal(unsafe?: boolean) {
  return unsafe && !internal.insideSheet ? null : internal
}

import {
  ANIMATION_SOURCE,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetBackdrop as GorhomBackdrop,
  BottomSheetFooter as GorhomFooter,
  useBottomSheetInternal,
  useBottomSheetSpringConfigs,
  useBottomSheetTimingConfigs,
  useGestureEventsHandlersDefault,
  type BottomSheetBackgroundProps,
  type GestureEventHandlerCallbackType,
  type BottomSheetBackdropProps as GorhomBackdropProps,
  type BottomSheetFooterProps as GorhomFooterProps,
} from "@gorhom/bottom-sheet"
import { colors, springs } from "@krew/tokens"
import { impactAsync, ImpactFeedbackStyle } from "expo-haptics"
import * as React from "react"
import {
  Pressable,
  useColorScheme,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"
import { ReduceMotion, useReducedMotion } from "react-native-reanimated"
import { Icon } from "./icon"
import { Typography, type TypographyProps } from "./typography"

export const SHEET_DISMISS_DISTANCE = 120
export const SHEET_FLICK_VELOCITY = 1000
export const SHEET_OVERLAY_OPACITY = 0.45
export const SHEET_REDUCED_MOTION_DURATION = 150

const SHEET_SHADOW = {
  shadowOffset: { width: 0, height: -4 },
  shadowOpacity: 0.1,
  shadowRadius: 24,
  elevation: 16,
} as const

/** Released below the lowest snap point: close past 120px or on a fast downward flick (design.md §8). */
export function shouldDismissSheet(dragBelowLowest: number, velocityY: number) {
  "worklet"
  return (
    dragBelowLowest > SHEET_DISMISS_DISTANCE || velocityY > SHEET_FLICK_VELOCITY
  )
}

/** Light haptic when the sheet settles on a different snap point, not on open or close. */
export function isSnapChange(previousIndex: number, nextIndex: number) {
  return previousIndex >= 0 && nextIndex >= 0 && previousIndex !== nextIndex
}

function useDismissThresholdHandlers() {
  const defaults = useGestureEventsHandlersDefault()
  const {
    animatedPosition,
    animatedDetentsState,
    animateToPosition,
    enablePanDownToClose,
  } = useBottomSheetInternal()

  const handleOnEnd: GestureEventHandlerCallbackType = React.useCallback(
    function handleOnEnd(source, payload) {
      "worklet"
      const { detents, closedDetentPosition } = animatedDetentsState.get()
      if (
        enablePanDownToClose &&
        detents?.length &&
        closedDetentPosition !== undefined
      ) {
        const lowest = Math.max(...detents)
        const dragBelowLowest = animatedPosition.value - lowest
        if (dragBelowLowest > 0) {
          animateToPosition(
            shouldDismissSheet(dragBelowLowest, payload.velocityY)
              ? closedDetentPosition
              : lowest,
            ANIMATION_SOURCE.GESTURE,
            payload.velocityY / 2
          )
          return
        }
      }
      defaults.handleOnEnd(source, payload)
    },
    [
      defaults,
      animatedPosition,
      animatedDetentsState,
      animateToPosition,
      enablePanDownToClose,
    ]
  )

  return { ...defaults, handleOnEnd }
}

interface BottomSheetContextValue {
  close: () => void
  footerHeight: number
}

const BottomSheetContext = React.createContext<BottomSheetContextValue | null>(
  null
)

function useBottomSheetContext(): BottomSheetContextValue {
  const context = React.useContext(BottomSheetContext)
  if (!context) {
    throw new Error(
      "[BottomSheet] Subcomponents must be used within a <BottomSheet>."
    )
  }
  return context
}

export interface BottomSheetBackdropProps {
  /** When false, tapping the backdrop does nothing. */
  dismissible?: boolean
}

const BottomSheetBackdropSlot: React.FC<BottomSheetBackdropProps> = () => null

function SheetBackdrop({
  dismissible = true,
  style,
  ...props
}: GorhomBackdropProps & BottomSheetBackdropProps) {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"
  return (
    <GorhomBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={SHEET_OVERLAY_OPACITY}
      pressBehavior={dismissible ? "close" : "none"}
      accessibilityLabel={dismissible ? "Close sheet" : undefined}
      style={[style, { backgroundColor: colors.overlay[scheme] }]}
    />
  )
}

export interface BottomSheetHandleProps {
  className?: string
}

function BottomSheetHandle({ className }: BottomSheetHandleProps) {
  return (
    <View
      testID="bottom-sheet-handle"
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Sheet handle"
      accessibilityHint="Drag up or down to resize the sheet"
      className={["items-center pt-2 pb-1", className]
        .filter(Boolean)
        .join(" ")}
    >
      <View className="h-1 w-9 rounded-chip bg-border" />
    </View>
  )
}

function SheetBackground({ style }: BottomSheetBackgroundProps) {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"
  return (
    <View
      pointerEvents="none"
      className="rounded-t-sheet border border-border bg-surface"
      style={[style, { ...SHEET_SHADOW, shadowColor: colors.overlay[scheme] }]}
    />
  )
}

export interface BottomSheetHeaderProps {
  className?: string
  children?: React.ReactNode
}

function BottomSheetHeader({ className, children }: BottomSheetHeaderProps) {
  return (
    <View
      testID="bottom-sheet-header"
      className={[
        "flex-row items-center justify-between gap-3 px-5 pt-2 pb-3",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </View>
  )
}

export type BottomSheetTitleProps = Omit<TypographyProps, "variant">

function BottomSheetTitle({ className, ...props }: BottomSheetTitleProps) {
  return (
    <Typography
      variant="heading-20"
      color="text"
      accessibilityRole="header"
      className={["flex-1", className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

export interface BottomSheetCloseButtonProps {
  accessibilityLabel?: string
  className?: string
}

function BottomSheetCloseButton({
  accessibilityLabel = "Close",
  className,
}: BottomSheetCloseButtonProps) {
  const { close } = useBottomSheetContext()
  return (
    <Pressable
      testID="bottom-sheet-close"
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={close}
      className={[
        "size-8 items-center justify-center rounded-chip border border-border bg-bg",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Icon name="X" size={16} color="text-muted" />
    </Pressable>
  )
}

export interface BottomSheetBodyProps {
  contentContainerStyle?: StyleProp<ViewStyle>
  children?: React.ReactNode
}

function BottomSheetBody({
  contentContainerStyle,
  children,
}: BottomSheetBodyProps) {
  const { footerHeight } = useBottomSheetContext()
  return (
    <BottomSheetScrollView
      testID="bottom-sheet-body"
      contentContainerStyle={[
        { paddingHorizontal: 20, paddingBottom: footerHeight + 16 },
        contentContainerStyle,
      ]}
    >
      {children}
    </BottomSheetScrollView>
  )
}

export interface BottomSheetFooterProps {
  className?: string
  children?: React.ReactNode
}

const BottomSheetFooterSlot: React.FC<BottomSheetFooterProps> = () => null

interface SheetParts {
  backdrop: React.ReactElement<BottomSheetBackdropProps> | null
  handle: React.ReactElement<BottomSheetHandleProps> | null
  footer: React.ReactElement<BottomSheetFooterProps> | null
  content: React.ReactNode[]
}

/** Gorhom renders backdrop, handle and footer through props, so lift them out of the children. */
export function partitionSheetChildren(children: React.ReactNode): SheetParts {
  const parts: SheetParts = {
    backdrop: null,
    handle: null,
    footer: null,
    content: [],
  }
  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child)) {
      if (child.type === BottomSheetBackdropSlot) {
        parts.backdrop = child as SheetParts["backdrop"]
        return
      }
      if (child.type === BottomSheetHandle) {
        parts.handle = child as SheetParts["handle"]
        return
      }
      if (child.type === BottomSheetFooterSlot) {
        parts.footer = child as SheetParts["footer"]
        return
      }
    }
    parts.content.push(child)
  })
  return parts
}

export interface BottomSheetProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  /** Ascending snap points. Omit to size the sheet to its content. */
  snapPoints?: Array<string | number>
  /** Snap point the sheet opens at. */
  initialSnapIndex?: number
  /** When false, drag-to-dismiss and backdrop taps are disabled. */
  dismissible?: boolean
  children?: React.ReactNode
}

function BottomSheetRoot({
  open,
  onOpenChange,
  snapPoints,
  initialSnapIndex = 0,
  dismissible = true,
  children,
}: BottomSheetProps) {
  const ref = React.useRef<BottomSheetModal>(null)
  const openRef = React.useRef(open)
  openRef.current = open
  const snapIndexRef = React.useRef(-1)
  const [footerHeight, setFooterHeight] = React.useState(0)

  const reduceMotion = useReducedMotion()
  const spring = useBottomSheetSpringConfigs(springs.fluid)
  const fade = useBottomSheetTimingConfigs({
    duration: SHEET_REDUCED_MOTION_DURATION,
  })

  React.useEffect(() => {
    if (open) ref.current?.present()
    else ref.current?.dismiss()
  }, [open])

  const close = React.useCallback(() => ref.current?.dismiss(), [])
  const contextValue = React.useMemo(
    () => ({ close, footerHeight }),
    [close, footerHeight]
  )

  const { backdrop, handle, footer, content } = partitionSheetChildren(children)
  const backdropProps = backdrop?.props
  const handleProps = handle?.props

  const renderBackdrop = React.useCallback(
    (props: GorhomBackdropProps) => (
      <SheetBackdrop
        {...props}
        dismissible={dismissible && backdropProps?.dismissible !== false}
      />
    ),
    [dismissible, backdropProps?.dismissible]
  )

  const renderHandle = React.useCallback(
    () => <BottomSheetHandle {...handleProps} />,
    [handleProps]
  )

  const footerChildren = footer?.props.children
  const footerClassName = footer?.props.className
  const renderFooter = React.useMemo(
    () =>
      footerChildren === undefined
        ? undefined
        : (props: GorhomFooterProps) => (
            <GorhomFooter {...props}>
              <View
                testID="bottom-sheet-footer"
                onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}
                className={[
                  "flex-row gap-3 border-t border-border bg-surface px-5 pt-3 pb-6",
                  footerClassName,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {footerChildren}
              </View>
            </GorhomFooter>
          ),
    [footerChildren, footerClassName]
  )

  return (
    <BottomSheetModal
      ref={ref}
      index={initialSnapIndex}
      snapPoints={snapPoints}
      enableDynamicSizing={!snapPoints}
      enablePanDownToClose={dismissible}
      gestureEventsHandlersHook={useDismissThresholdHandlers}
      animationConfigs={reduceMotion ? fade : spring}
      overrideReduceMotion={ReduceMotion.Never}
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      backgroundComponent={SheetBackground}
      footerComponent={renderFooter}
      accessibilityViewIsModal
      onChange={(index) => {
        if (isSnapChange(snapIndexRef.current, index)) {
          void impactAsync(ImpactFeedbackStyle.Light)
        }
        snapIndexRef.current = index
      }}
      onDismiss={() => {
        snapIndexRef.current = -1
        setFooterHeight(0)
        if (openRef.current) onOpenChange?.(false)
      }}
    >
      <BottomSheetContext.Provider value={contextValue}>
        {content}
      </BottomSheetContext.Provider>
    </BottomSheetModal>
  )
}

export type BottomSheetComponent = typeof BottomSheetRoot & {
  Backdrop: typeof BottomSheetBackdropSlot
  Handle: typeof BottomSheetHandle
  Header: typeof BottomSheetHeader
  Title: typeof BottomSheetTitle
  CloseButton: typeof BottomSheetCloseButton
  Body: typeof BottomSheetBody
  Footer: typeof BottomSheetFooterSlot
}

export const BottomSheet: BottomSheetComponent = Object.assign(
  BottomSheetRoot,
  {
    Backdrop: BottomSheetBackdropSlot,
    Handle: BottomSheetHandle,
    Header: BottomSheetHeader,
    Title: BottomSheetTitle,
    CloseButton: BottomSheetCloseButton,
    Body: BottomSheetBody,
    Footer: BottomSheetFooterSlot,
  }
)

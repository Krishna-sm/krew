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
export const SHEET_MIN_SNAP_POINT = "25%"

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
  const {
    handleOnStart,
    handleOnChange,
    handleOnFinalize,
    handleOnEnd: defaultOnEnd,
  } = useGestureEventsHandlersDefault()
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
      defaultOnEnd(source, payload)
    },
    [
      defaultOnEnd,
      animatedPosition,
      animatedDetentsState,
      animateToPosition,
      enablePanDownToClose,
    ]
  )

  return React.useMemo(
    () => ({ handleOnStart, handleOnChange, handleOnEnd, handleOnFinalize }),
    [handleOnStart, handleOnChange, handleOnEnd, handleOnFinalize]
  )
}

interface BottomSheetContextValue {
  close: () => void
  footerHeight: HeightStore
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
  const height = React.useSyncExternalStore(
    footerHeight.subscribe,
    footerHeight.get
  )
  return (
    <BottomSheetScrollView
      testID="bottom-sheet-body"
      contentContainerStyle={[
        { paddingHorizontal: 20, paddingBottom: height + 16 },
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
  header: React.ReactElement<BottomSheetHeaderProps> | null
  footer: React.ReactElement<BottomSheetFooterProps> | null
  content: React.ReactNode[]
}

function isSlot<P>(
  child: React.ReactNode,
  slot: React.FC<P>
): child is React.ReactElement<P> {
  return React.isValidElement(child) && child.type === slot
}

/**
 * Gorhom renders backdrop, handle and footer through props, so lift them out of the children.
 * The header rides in the handle slot: gorhom sizes a content-fit sheet as handle + scroll content,
 * so a header outside the handle would be clipped.
 */
export function partitionSheetChildren(children: React.ReactNode): SheetParts {
  const parts: SheetParts = {
    backdrop: null,
    handle: null,
    header: null,
    footer: null,
    content: [],
  }
  React.Children.forEach(children, (child) => {
    if (isSlot(child, BottomSheetBackdropSlot)) parts.backdrop = child
    else if (isSlot(child, BottomSheetHandle)) parts.handle = child
    else if (isSlot(child, BottomSheetHeader)) parts.header = child
    else if (isSlot(child, BottomSheetFooterSlot)) parts.footer = child
    else parts.content.push(child)
  })
  return parts
}

export interface HeightStore {
  get: () => number
  set: (height: number) => void
  subscribe: (listener: () => void) => () => void
}

/** Footer height lives outside React state so measuring it never re-renders the sheet mid-animation. */
export function createHeightStore(): HeightStore {
  let height = 0
  const listeners = new Set<() => void>()
  return {
    get: () => height,
    set: (next) => {
      if (next === height) return
      height = next
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export interface BottomSheetProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  /** Ascending snap points. Omit to open at the content height, never below 25% of the screen. */
  snapPoints?: Array<string | number>
  /** Snap point the sheet opens at, when `snapPoints` is set. */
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
  const presentedRef = React.useRef(false)
  const snapIndexRef = React.useRef(-1)
  const onOpenChangeRef = React.useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange
  const [footerHeight] = React.useState(createHeightStore)

  const reduceMotion = useReducedMotion()
  const spring = useBottomSheetSpringConfigs(springs.fluid)
  const fade = useBottomSheetTimingConfigs({
    duration: SHEET_REDUCED_MOTION_DURATION,
  })

  // Gorhom restarts the open animation whenever its props change identity, so every prop below is memoized.
  const snapKey = snapPoints ? JSON.stringify(snapPoints) : undefined
  const stableSnapPoints = React.useMemo(() => snapPoints, [snapKey])
  const sizesToContent = !stableSnapPoints
  const detents = React.useMemo(
    () => stableSnapPoints ?? [SHEET_MIN_SNAP_POINT],
    [stableSnapPoints]
  )

  React.useEffect(() => {
    if (open) {
      presentedRef.current = true
      ref.current?.present()
    } else if (presentedRef.current) {
      presentedRef.current = false
      ref.current?.dismiss()
    }
  }, [open])

  const close = React.useCallback(() => ref.current?.dismiss(), [])
  const contextValue = React.useMemo(
    () => ({ close, footerHeight }),
    [close, footerHeight]
  )

  const { backdrop, handle, header, footer, content } = React.useMemo(
    () => partitionSheetChildren(children),
    [children]
  )
  const backdropDismissible =
    dismissible && backdrop?.props.dismissible !== false
  const handleClassName = handle?.props.className
  const footerChildren = footer?.props.children
  const footerClassName = footer?.props.className

  const renderBackdrop = React.useCallback(
    (props: GorhomBackdropProps) => (
      <SheetBackdrop {...props} dismissible={backdropDismissible} />
    ),
    [backdropDismissible]
  )

  const renderHandle = React.useCallback(
    () => (
      <BottomSheetContext.Provider value={contextValue}>
        <BottomSheetHandle className={handleClassName} />
        {header}
      </BottomSheetContext.Provider>
    ),
    [contextValue, handleClassName, header]
  )

  const renderFooter = React.useMemo(
    () =>
      footerChildren === undefined
        ? undefined
        : (props: GorhomFooterProps) => (
            <GorhomFooter {...props}>
              <View
                testID="bottom-sheet-footer"
                onLayout={(e) => footerHeight.set(e.nativeEvent.layout.height)}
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
    [footerChildren, footerClassName, footerHeight]
  )

  const handleChange = React.useCallback((index: number) => {
    if (isSnapChange(snapIndexRef.current, index)) {
      void impactAsync(ImpactFeedbackStyle.Light)
    }
    snapIndexRef.current = index
  }, [])

  const handleDismiss = React.useCallback(() => {
    snapIndexRef.current = -1
    footerHeight.set(0)
    if (presentedRef.current) {
      presentedRef.current = false
      onOpenChangeRef.current?.(false)
    }
  }, [footerHeight])

  const sheetContent = React.useMemo(
    () => (
      <BottomSheetContext.Provider value={contextValue}>
        {content}
      </BottomSheetContext.Provider>
    ),
    [contextValue, content]
  )

  return (
    <BottomSheetModal
      ref={ref}
      // Content-fit sheets get two detents, 25% and the content height; index 1 is the taller one.
      index={sizesToContent ? 1 : initialSnapIndex}
      snapPoints={detents}
      enableDynamicSizing={sizesToContent}
      enablePanDownToClose={dismissible}
      stackBehavior="push"
      gestureEventsHandlersHook={useDismissThresholdHandlers}
      animationConfigs={reduceMotion ? fade : spring}
      overrideReduceMotion={ReduceMotion.Never}
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      backgroundComponent={SheetBackground}
      footerComponent={renderFooter}
      accessibilityViewIsModal
      onChange={handleChange}
      onDismiss={handleDismiss}
    >
      {sheetContent}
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

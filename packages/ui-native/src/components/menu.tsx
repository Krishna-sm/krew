import type { ButtonSize, ButtonVariant } from "@krew/ui-shared/button"
import { springs } from "@krew/ui-shared/tokens"
import { impactAsync, ImpactFeedbackStyle } from "expo-haptics"
import * as React from "react"
import {
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native"
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated"

import { Button } from "./button"
import { Icon, type IconName } from "./icon"
import { Typography, type TypographyColor } from "./typography"

export interface AnchorRect {
  x: number
  y: number
  width: number
  height: number
}

export type MenuPlacement = "top" | "bottom"
export type MenuAlign = "start" | "end"

export interface ViewHandle {
  measureInWindow?: (
    callback: (x: number, y: number, width: number, height: number) => void
  ) => void
}

interface MenuContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  anchor: AnchorRect | null
  setAnchor: (rect: AnchorRect | null) => void
  triggerRef: React.RefObject<ViewHandle | null>
  closeMenu: () => void
}

const MenuContext = React.createContext<MenuContextValue | null>(null)

export function useMenuContext(): MenuContextValue {
  const context = React.useContext(MenuContext)
  if (!context) {
    throw new Error("Menu components must be used within a <Menu> provider.")
  }
  return context
}

export interface MenuProps {
  /** Controlled open state */
  open?: boolean
  /** Initial open state when uncontrolled */
  defaultOpen?: boolean
  /** Callback fired when open state changes */
  onOpenChange?: (open: boolean) => void
  /** Trigger and content children */
  children: React.ReactNode
}

function MenuRoot({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: MenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const [anchor, setAnchor] = React.useState<AnchorRect | null>(null)
  const triggerRef = React.useRef<ViewHandle | null>(null)

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [isControlled, onOpenChange]
  )

  const closeMenu = React.useCallback(() => {
    setOpen(false)
  }, [setOpen])

  const contextValue = React.useMemo<MenuContextValue>(
    () => ({
      open,
      setOpen,
      anchor,
      setAnchor,
      triggerRef,
      closeMenu,
    }),
    [open, setOpen, anchor, closeMenu]
  )

  return (
    <MenuContext.Provider value={contextValue}>{children}</MenuContext.Provider>
  )
}

export interface MenuTriggerProps {
  /** Target component or element to act as the trigger */
  children: React.ReactNode
  /** When true, clones the single child element and attaches press handlers */
  asChild?: boolean
  /** Visual variant when rendering default Button (default: "ghost") */
  variant?: ButtonVariant
  /** Button size when rendering default Button (default: "sm") */
  size?: ButtonSize
  /** Accessibility label for the trigger button */
  accessibilityLabel?: string
  /** Optional container style */
  style?: StyleProp<ViewStyle>
  /** Additional Tailwind class names */
  className?: string
  /** Optional testID */
  testID?: string
}

function MenuTrigger({
  children,
  asChild = false,
  variant = "ghost",
  size = "sm",
  accessibilityLabel,
  style,
  className,
  testID = "menu-trigger",
}: MenuTriggerProps) {
  const { setOpen, setAnchor, triggerRef } = useMenuContext()

  const setTriggerNode = React.useCallback(
    (node: unknown) => {
      triggerRef.current = node as ViewHandle | null
    },
    [triggerRef]
  )

  const handlePress = React.useCallback(() => {
    const target = triggerRef.current
    if (target && typeof target.measureInWindow === "function") {
      target.measureInWindow(
        (x: number, y: number, width: number, height: number) => {
          setAnchor({ x, y, width, height })
          setOpen(true)
        }
      )
    } else {
      setOpen(true)
    }
  }, [setAnchor, setOpen, triggerRef])

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{
      onPress?: (e: GestureResponderEvent) => void
      ref?: React.Ref<unknown>
    }>

    return (
      <View
        ref={setTriggerNode}
        collapsable={false}
        testID={testID}
        style={style}
        className={className}
      >
        {React.cloneElement(child, {
          onPress: (e: GestureResponderEvent) => {
            child.props.onPress?.(e)
            handlePress()
          },
        })}
      </View>
    )
  }

  return (
    <View
      ref={setTriggerNode}
      collapsable={false}
      style={style}
      className={className}
    >
      <Button
        testID={testID}
        variant={variant}
        size={size}
        onPress={handlePress}
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </Button>
    </View>
  )
}

export interface MenuContentProps {
  /** Menu items, separators, and groups */
  children: React.ReactNode
  /** Distance in pixels between anchor trigger and menu card (default: 6) */
  sideOffset?: number
  /** Alignment offset in pixels (default: 0) */
  alignOffset?: number
  /** Padding from edge of screen in pixels (default: 12) */
  collisionPadding?: number
  /** Additional Tailwind class names */
  className?: string
  /** Custom container style */
  style?: StyleProp<ViewStyle>
  /** Root testID */
  testID?: string
}

const MENU_DEFAULT_WIDTH = 240
const MENU_ESTIMATED_HEIGHT = 280

function MenuContent({
  children,
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 12,
  className,
  style,
  testID = "menu-content",
}: MenuContentProps) {
  const { open, closeMenu, anchor } = useMenuContext()
  const { width: screenWidth, height: screenHeight } = useWindowDimensions()
  const reduceMotion = useReducedMotion()

  const [modalVisible, setModalVisible] = React.useState(open)
  const [contentHeight, setContentHeight] = React.useState(
    MENU_ESTIMATED_HEIGHT
  )
  const dismissTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )

  const opacity = useSharedValue(0)
  const scale = useSharedValue(reduceMotion ? 1 : 0.92)
  const translateY = useSharedValue(0)

  const placement: MenuPlacement = React.useMemo(() => {
    if (!anchor) return "bottom"
    const spaceBelow = screenHeight - (anchor.y + anchor.height + sideOffset)
    const spaceAbove = anchor.y - sideOffset
    return spaceBelow >= contentHeight || spaceBelow >= spaceAbove
      ? "bottom"
      : "top"
  }, [anchor, screenHeight, sideOffset, contentHeight])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }))

  const finishDismiss = React.useCallback(() => {
    setModalVisible(false)
    closeMenu()
  }, [closeMenu])

  const dismiss = React.useCallback(() => {
    if (reduceMotion) {
      finishDismiss()
      return
    }

    opacity.value = withTiming(0, { duration: 120 })
    scale.value = withTiming(0.96, { duration: 120 })

    if (dismissTimerRef.current) {
      clearTimeout(dismissTimerRef.current)
    }
    dismissTimerRef.current = setTimeout(finishDismiss, 120)
  }, [finishDismiss, opacity, reduceMotion, scale])

  React.useEffect(() => {
    return () => {
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current)
      }
    }
  }, [])

  React.useEffect(() => {
    if (open) {
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current)
      }
      setModalVisible(true)
      const enterOffset = placement === "bottom" ? -8 : 8
      translateY.value = reduceMotion ? 0 : enterOffset
      opacity.value = withTiming(1, { duration: 160 })
      scale.value = reduceMotion ? 1 : withSpring(1, springs.quick)
      if (!reduceMotion) {
        translateY.value = withSpring(0, springs.quick)
      }
    } else if (modalVisible) {
      dismiss()
    }
  }, [
    dismiss,
    modalVisible,
    open,
    placement,
    reduceMotion,
    scale,
    translateY,
    opacity,
  ])

  const positionStyle: ViewStyle = React.useMemo(() => {
    if (!anchor) {
      return {
        top: 80,
        left: collisionPadding,
      }
    }

    let left = anchor.x + alignOffset
    if (left + MENU_DEFAULT_WIDTH > screenWidth - collisionPadding) {
      left = anchor.x + anchor.width - MENU_DEFAULT_WIDTH - alignOffset
    }
    left = Math.max(
      collisionPadding,
      Math.min(left, screenWidth - MENU_DEFAULT_WIDTH - collisionPadding)
    )

    if (placement === "bottom") {
      return {
        top: Math.max(collisionPadding, anchor.y + anchor.height + sideOffset),
        left,
      }
    }

    return {
      bottom: Math.max(collisionPadding, screenHeight - anchor.y + sideOffset),
      left,
    }
  }, [
    anchor,
    alignOffset,
    collisionPadding,
    placement,
    screenHeight,
    screenWidth,
    sideOffset,
  ])

  const handleLayout = React.useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout
    if (height > 0) {
      setContentHeight(height)
    }
  }, [])

  if (!modalVisible) {
    return null
  }

  return (
    <Modal
      transparent
      visible={modalVisible}
      animationType="none"
      onRequestClose={dismiss}
      statusBarTranslucent
    >
      <Pressable
        testID={`${testID}-backdrop`}
        accessibilityLabel="Dismiss menu"
        accessibilityRole="button"
        style={StyleSheet.absoluteFill}
        onPress={dismiss}
      />

      <Animated.View
        testID={testID}
        accessibilityRole="menu"
        onLayout={handleLayout}
        style={[styles.container, positionStyle, animatedStyle, style]}
        className={[
          "bg-surface border border-border rounded-card py-1.5 px-1 min-w-[220px] max-w-[280px]",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </Animated.View>
    </Modal>
  )
}

export interface MenuItemProps {
  /** Leading icon name or React node */
  icon?: IconName | React.ReactNode
  /** Item label content */
  children: React.ReactNode
  /** Visual variant: default or destructive */
  variant?: "default" | "destructive"
  /** Optional trailing element (e.g. ChevronRight or badge) */
  trailing?: React.ReactNode
  /** Press handler */
  onPress?: () => void | Promise<void>
  /** Whether tapping the item closes the menu (default: true) */
  closeOnPress?: boolean
  /** When true, disables user interaction, dims the item, and prevents firing onPress */
  disabled?: boolean
  /** Additional Tailwind class names */
  className?: string
  /** Custom container style */
  style?: StyleProp<ViewStyle>
  /** Optional testID */
  testID?: string
}

export interface MenuItemContextValue {
  contentColor: TypographyColor
  disabled: boolean
  isDestructive: boolean
}

export const MenuItemContext = React.createContext<MenuItemContextValue>({
  contentColor: "text",
  disabled: false,
  isDestructive: false,
})

export function useMenuItemContext(): MenuItemContextValue {
  return React.useContext(MenuItemContext)
}

export interface MenuItemLabelProps {
  /** Text or content for the label */
  children: React.ReactNode
  /** Number of lines before truncating (default: 1) */
  numberOfLines?: number
  /** Color override (defaults to theme/variant color from MenuItem) */
  color?: TypographyColor
  /** Additional Tailwind class names */
  className?: string
  /** Optional testID */
  testID?: string
}

function MenuItemLabel({
  children,
  numberOfLines = 1,
  color,
  className,
  testID = "menu-item-label",
}: MenuItemLabelProps) {
  const context = useMenuItemContext()
  const resolvedColor = color ?? context.contentColor

  return (
    <Typography
      testID={testID}
      variant="body-14"
      color={resolvedColor}
      numberOfLines={numberOfLines}
      className={className}
    >
      {children}
    </Typography>
  )
}

function MenuItemRoot({
  icon,
  children,
  variant = "default",
  trailing,
  onPress,
  closeOnPress = true,
  disabled = false,
  className,
  style,
  testID = "menu-item",
}: MenuItemProps) {
  const { closeMenu } = useMenuContext()
  const isDestructive = variant === "destructive"
  const contentColor: TypographyColor = disabled
    ? "text-muted"
    : isDestructive
      ? "status-rejected"
      : "text"

  const handlePress = React.useCallback(async () => {
    if (disabled) return

    if (isDestructive) {
      void impactAsync(ImpactFeedbackStyle.Medium)
    }

    if (closeOnPress) {
      closeMenu()
    }

    await onPress?.()
  }, [closeMenu, closeOnPress, disabled, isDestructive, onPress])

  const renderIcon = () => {
    if (!icon) return null
    if (typeof icon === "string") {
      return <Icon name={icon as IconName} size="sm" color={contentColor} />
    }
    return icon
  }

  const contextValue = React.useMemo<MenuItemContextValue>(
    () => ({
      contentColor,
      disabled,
      isDestructive,
    }),
    [contentColor, disabled, isDestructive]
  )

  return (
    <Pressable
      testID={testID}
      accessible
      accessibilityRole="menuitem"
      accessibilityState={{ disabled }}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        style,
        pressed && !disabled && styles.pressedItem,
        disabled && styles.disabledItem,
      ]}
      className={[
        "flex-row items-center justify-between px-3 py-2.5 rounded-button active:bg-border/30",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <MenuItemContext.Provider value={contextValue}>
        <View
          className={[
            "flex-1",
            icon ? "flex-row items-center gap-3" : undefined,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {renderIcon()}
          {children}
        </View>

        {trailing ? <View className="ml-2">{trailing}</View> : null}
      </MenuItemContext.Provider>
    </Pressable>
  )
}

export type MenuItemComponent = typeof MenuItemRoot & {
  Label: typeof MenuItemLabel
}

export const MenuItem: MenuItemComponent = Object.assign(MenuItemRoot, {
  Label: MenuItemLabel,
})

export interface MenuGroupProps {
  /** Optional section header label */
  label?: string
  /** Child items */
  children: React.ReactNode
  /** Optional testID */
  testID?: string
  /** Additional Tailwind class names */
  className?: string
}

function MenuGroup({
  label,
  children,
  testID = "menu-group",
  className,
}: MenuGroupProps) {
  return (
    <View testID={testID} className={className}>
      {label ? <MenuLabel>{label}</MenuLabel> : null}
      {children}
    </View>
  )
}

export interface MenuLabelProps {
  /** Label content */
  children: React.ReactNode
  /** Optional testID */
  testID?: string
  /** Additional Tailwind class names */
  className?: string
}

function MenuLabel({
  children,
  testID = "menu-label",
  className,
}: MenuLabelProps) {
  return (
    <Typography
      testID={testID}
      variant="caption-12-medium"
      color="text-muted"
      className={["px-3 pt-2 pb-1", className].filter(Boolean).join(" ")}
    >
      {children}
    </Typography>
  )
}

export interface MenuSeparatorProps {
  /** Optional testID */
  testID?: string
  /** Additional Tailwind class names */
  className?: string
  /** Custom style */
  style?: StyleProp<ViewStyle>
}

function MenuSeparator({
  testID = "menu-separator",
  className,
  style,
}: MenuSeparatorProps) {
  return (
    <View
      testID={testID}
      accessibilityRole="none"
      accessibilityElementsHidden={true}
      importantForAccessibility="no"
      style={style}
      className={["h-px bg-border my-1 mx-2", className]
        .filter(Boolean)
        .join(" ")}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  pressedItem: {
    opacity: 0.85,
  },
  disabledItem: {
    opacity: 0.45,
  },
})

export type MenuComponent = typeof MenuRoot & {
  Trigger: typeof MenuTrigger
  Content: typeof MenuContent
  Item: typeof MenuItem
  ItemLabel: typeof MenuItemLabel
  Separator: typeof MenuSeparator
  Group: typeof MenuGroup
  Label: typeof MenuLabel
}

export const Menu: MenuComponent = Object.assign(MenuRoot, {
  Trigger: MenuTrigger,
  Content: MenuContent,
  Item: MenuItem,
  ItemLabel: MenuItemLabel,
  Separator: MenuSeparator,
  Group: MenuGroup,
  Label: MenuLabel,
})

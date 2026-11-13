import * as React from "react"
import {
  type GestureResponderEvent,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native"

import { Button } from "./button"
import { Icon, type IconName } from "./icon"
import { InputGroup } from "./input"
import { Typography } from "./typography"

export type HeaderBackground = "surface" | "none"
export type HeaderTitleAlignment = "left" | "center"

export interface HeaderContextValue {
  hasSearch: boolean
}

export const HeaderContext = React.createContext<HeaderContextValue>({
  hasSearch: false,
})

export const HeaderBannerContext = React.createContext<React.ReactNode | null>(
  null
)

export function HeaderBannerProvider({
  value,
  children,
}: {
  value: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <HeaderBannerContext.Provider value={value}>
      {children}
    </HeaderBannerContext.Provider>
  )
}

function hasSearchPrimitive(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some((child) => {
    if (!React.isValidElement(child)) return false
    const type = child.type as { __headerPrimitive?: string }
    if (type?.__headerPrimitive === "search" || child.type === HeaderSearch) {
      return true
    }
    const childProps = child.props as { children?: React.ReactNode }
    if (childProps?.children) {
      return hasSearchPrimitive(childProps.children)
    }
    return false
  })
}

export interface HeaderProps extends ViewProps {
  topInset?: number
  background?: HeaderBackground
  className?: string
  children?: React.ReactNode
  banner?: React.ReactNode
  testID?: string
}

function HeaderRoot({
  topInset = 0,
  background = "surface",
  className,
  style,
  children,
  banner: bannerProp,
  testID = "header-root",
  ...props
}: HeaderProps) {
  const hasSearch = hasSearchPrimitive(children)
  const isSurface = background === "surface"
  const contextBanner = React.useContext(HeaderBannerContext)
  const banner = bannerProp ?? contextBanner

  const containerClasses = [
    "w-full z-10 px-4",
    isSurface
      ? "bg-surface border-b border-border"
      : "bg-transparent border-transparent",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <HeaderContext.Provider value={{ hasSearch }}>
      <View
        testID={testID}
        accessibilityRole="header"
        className={containerClasses}
        style={[{ paddingTop: topInset }, style]}
        {...props}
      >
        <View className="h-[52px] w-full flex-row items-center justify-between gap-3">
          {children}
        </View>
        {banner ? (
          <View className="-mx-4" testID="header-banner-slot">
            {banner}
          </View>
        ) : null}
      </View>
    </HeaderContext.Provider>
  )
}

export interface HeaderBackButtonProps {
  onPress?: (event: GestureResponderEvent) => void
  accessibilityLabel?: string
  icon?: React.ReactNode
  disabled?: boolean
  hidden?: boolean
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
}

function HeaderBackButton({
  onPress,
  accessibilityLabel = "Back",
  icon,
  disabled = false,
  hidden = false,
  className,
  style,
  testID = "header-back-button",
}: HeaderBackButtonProps) {
  const headerContext = React.useContext(HeaderContext)
  const hasSearch = headerContext?.hasSearch ?? false

  if (hidden || hasSearch) {
    return null
  }

  const classes = ["-ml-2 h-10 w-10 p-0 rounded-button", className]
    .filter(Boolean)
    .join(" ")

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={disabled}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      className={classes}
      style={style}
    >
      {icon ?? (
        <Icon
          name="ChevronLeft"
          size={24}
          color="text"
          testID="header-back-icon"
        />
      )}
    </Button>
  )
}

export interface HeaderContentProps extends ViewProps {
  className?: string
  children?: React.ReactNode
  testID?: string
}

function HeaderContent({
  className,
  style,
  children,
  testID = "header-content",
  ...props
}: HeaderContentProps) {
  const classes = ["flex-1 min-w-0 justify-center", className]
    .filter(Boolean)
    .join(" ")

  return (
    <View testID={testID} className={classes} style={style} {...props}>
      {children}
    </View>
  )
}

export interface HeaderTitleProps {
  children?: React.ReactNode
  subtitle?: React.ReactNode
  alignment?: HeaderTitleAlignment
  align?: HeaderTitleAlignment
  className?: string
  testID?: string
}

function HeaderTitle({
  children,
  subtitle,
  alignment,
  align = "left",
  className,
  testID = "header-title",
}: HeaderTitleProps) {
  const resolvedAlignment = alignment ?? align
  const isCenter = resolvedAlignment === "center"
  const alignmentClass = isCenter
    ? "items-center text-center"
    : "items-start text-left"

  return (
    <View
      testID={testID}
      className={[
        "justify-center",
        isCenter ? "items-center" : "items-start",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {typeof children === "string" ? (
        <Typography
          variant="heading-20"
          color="text"
          numberOfLines={1}
          ellipsizeMode="tail"
          className={alignmentClass}
        >
          {children}
        </Typography>
      ) : (
        children
      )}
      {typeof subtitle === "string" ? (
        <Typography
          variant="caption-12"
          color="text-muted"
          numberOfLines={1}
          ellipsizeMode="tail"
          className={alignmentClass}
        >
          {subtitle}
        </Typography>
      ) : (
        subtitle
      )}
    </View>
  )
}

export interface HeaderSearchProps {
  value: string
  onChangeText: (text: string) => void
  placeholder?: string
  onClose?: () => void
  autoFocus?: boolean
  accessibilityLabel?: string
  closeAccessibilityLabel?: string
  className?: string
  testID?: string
}

function HeaderSearch({
  value,
  onChangeText,
  placeholder = "Search...",
  onClose,
  autoFocus = true,
  accessibilityLabel = "Search input",
  closeAccessibilityLabel = "Close search",
  className,
  testID = "header-search",
}: HeaderSearchProps) {
  const containerClasses = [
    "h-10 min-h-[40px] px-0 border-0 border-transparent bg-transparent rounded-button",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <InputGroup
      testID={testID}
      className={containerClasses}
      style={{ borderWidth: 0, borderColor: "transparent" }}
    >
      <InputGroup.Prefix>
        <Icon
          name="Search"
          size={18}
          color="text-muted"
          testID="header-search-icon"
        />
      </InputGroup.Prefix>
      <InputGroup.Input
        testID="header-search-input"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoFocus={autoFocus}
        returnKeyType="search"
        accessibilityLabel={accessibilityLabel}
        className="text-body-14"
      />
      {onClose && (
        <InputGroup.Suffix inset="button">
          <Button
            variant="ghost"
            size="sm"
            onPress={onClose}
            accessibilityLabel={closeAccessibilityLabel}
            testID="header-search-close-button"
            className="h-8 w-8 rounded-button p-0"
          >
            <Icon name="X" size={18} color="text" />
          </Button>
        </InputGroup.Suffix>
      )}
    </InputGroup>
  )
}
HeaderSearch.__headerPrimitive = "search" as const

export interface HeaderActionsProps extends ViewProps {
  className?: string
  children?: React.ReactNode
  testID?: string
}

function HeaderActions({
  className,
  style,
  children,
  testID = "header-actions",
  ...props
}: HeaderActionsProps) {
  const classes = ["flex-row items-center gap-1 shrink-0 -mr-2", className]
    .filter(Boolean)
    .join(" ")

  return (
    <View testID={testID} className={classes} style={style} {...props}>
      {children}
    </View>
  )
}

export interface HeaderActionProps {
  icon?: React.ReactNode | IconName
  onPress?: (event: GestureResponderEvent) => void
  accessibilityLabel: string
  badge?: boolean | number | string
  disabled?: boolean
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
  children?: React.ReactNode
}

function HeaderAction({
  icon,
  onPress,
  accessibilityLabel,
  badge,
  disabled = false,
  className,
  style,
  testID = "header-action",
  children,
}: HeaderActionProps) {
  const content =
    children ??
    (typeof icon === "string" ? (
      <Icon name={icon as IconName} size={22} color="text" />
    ) : (
      icon
    ))

  const classes = ["relative h-10 w-10 p-0 rounded-button", className]
    .filter(Boolean)
    .join(" ")

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={disabled}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      className={classes}
      style={style}
    >
      {content}
      {badge === true && (
        <View
          testID="header-action-badge-dot"
          className="absolute top-2 right-2 h-2 w-2 rounded-full bg-status-rejected"
        />
      )}
      {typeof badge !== "boolean" && badge !== undefined && (
        <View
          testID="header-action-badge-count"
          className="absolute top-0.5 right-0.5 h-4 min-w-[16px] items-center justify-center rounded-chip bg-status-rejected px-1"
        >
          <Typography variant="caption-12-medium" color="surface">
            {typeof badge === "number" && badge > 9 ? "9+" : String(badge)}
          </Typography>
        </View>
      )}
    </Button>
  )
}

export type HeaderComponent = typeof HeaderRoot & {
  BackButton: typeof HeaderBackButton
  Content: typeof HeaderContent
  Title: typeof HeaderTitle
  Search: typeof HeaderSearch
  Actions: typeof HeaderActions
  Action: typeof HeaderAction
}

export const Header: HeaderComponent = Object.assign(HeaderRoot, {
  BackButton: HeaderBackButton,
  Content: HeaderContent,
  Title: HeaderTitle,
  Search: HeaderSearch,
  Actions: HeaderActions,
  Action: HeaderAction,
})

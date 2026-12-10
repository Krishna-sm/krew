import type { PublicManagerSummary } from "@krew/contracts-access-control"
import type { Locale } from "@krew/locals"
import type { IconName } from "@krew/ui-native/components/icon"
import type * as React from "react"

export type SettingRowVariant = "navigation" | "switch"

export interface SettingRowBaseProps {
  readonly icon: IconName
  readonly title: string
  readonly disabled?: boolean
  readonly accessibilityLabel?: string
  readonly testID?: string
}

export interface SettingNavigationRowProps extends SettingRowBaseProps {
  readonly variant?: "navigation"
  readonly value?: string
  readonly onPress?: () => void
}

export interface SettingSwitchRowProps extends SettingRowBaseProps {
  readonly variant: "switch"
  readonly checked: boolean
  readonly onCheckedChange: (checked: boolean) => void
  readonly onPress?: () => void
}

export type SettingRowProps = SettingNavigationRowProps | SettingSwitchRowProps

export interface SettingSectionProps {
  readonly title: string
  readonly children: React.ReactNode
  readonly testID?: string
}

export interface ProfileHeroProps {
  readonly name?: string | null
  readonly subtitle?: string | null
  readonly image?: string | null
  readonly onPress?: () => void
  readonly testID?: string
}

export interface ReportingManagerCardProps {
  readonly manager: PublicManagerSummary | null
  readonly isLoading?: boolean
  readonly onPress?: () => void
  readonly testID?: string
}

export interface ReportingManagerScreenProps {
  readonly manager: PublicManagerSummary | null
  readonly isLoading?: boolean
  readonly onBack?: () => void
  readonly testID?: string
}

export interface LanguageSheetProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly currentLanguage: Locale
  readonly onSelectLanguage: (code: Locale) => void
  readonly testID?: string
}

export interface SettingsScreenProps {
  readonly userName?: string | null
  readonly userEmail?: string | null
  readonly userPhone?: string | null
  readonly userImage?: string | null
  readonly isDarkTheme?: boolean
  readonly onThemeToggle?: (checked: boolean) => void
  readonly languageLabel?: string
  readonly onLanguagePress?: () => void
  readonly notificationsLabel?: string
  readonly onNotificationsPress?: () => void
  readonly appVersion?: string | null
  readonly signingOut?: boolean
  readonly onSignOut?: () => void
  readonly onBack?: () => void
  readonly onViewProfile?: () => void
  readonly testID?: string
}

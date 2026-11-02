export interface SettingsScreenProps {
  readonly onSignOut?: () => void
  readonly signingOut?: boolean
  readonly userName?: string | null
  readonly userPhone?: string | null
}

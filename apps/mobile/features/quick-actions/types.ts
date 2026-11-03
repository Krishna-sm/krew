import type { Action, Resource } from "@krew/contracts-access-control"
import type { TranslationKey } from "@krew/locals"
import type { IconName } from "@krew/ui-native/components/icon"

export interface QuickActionConfig<R extends Resource = Resource> {
  id: string
  icon: IconName
  label: TranslationKey
  href: string
  permission: {
    resource: R
    action: Action<R>
  }
}

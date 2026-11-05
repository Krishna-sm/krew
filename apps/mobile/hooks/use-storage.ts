import type { Locale } from "@krew/locals"
import AsyncStorage from "@react-native-async-storage/async-storage"

export enum StorageKey {
  ONBOARDING_COMPLETED = "krew.onboarding-completed",
  THEME_PREFERENCE = "krew.theme-preference",
  LOCALE_PREFERENCE = "krew.locale-preference",
  DISMISSED_UPDATE_BUILD = "krew.dismissed-update-build",
}

export interface StorageValueMap {
  [StorageKey.ONBOARDING_COMPLETED]: boolean
  [StorageKey.THEME_PREFERENCE]: "system" | "light" | "dark"
  [StorageKey.LOCALE_PREFERENCE]: Locale
  [StorageKey.DISMISSED_UPDATE_BUILD]: number
}

export type StorageValue<K extends StorageKey> = K extends keyof StorageValueMap
  ? StorageValueMap[K]
  : unknown

function serializeValue<T>(value: T): string {
  if (typeof value === "string") return value
  return JSON.stringify(value)
}

function deserializeValue<T>(raw: string | null): T | null {
  if (raw === null) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return raw as unknown as T
  }
}

export interface AppStorage {
  get<K extends StorageKey>(key: K): Promise<StorageValue<K> | null>
  get<K extends StorageKey>(
    key: K,
    defaultValue: StorageValue<K>
  ): Promise<StorageValue<K>>
  set<K extends StorageKey>(key: K, value: StorageValue<K>): Promise<void>
  remove(key: StorageKey): Promise<void>
  deleteAll(): Promise<void>
  flush(): Promise<void>
}

export const storage: AppStorage = {
  async get<K extends StorageKey>(
    key: K,
    defaultValue?: StorageValue<K>
  ): Promise<StorageValue<K> | null> {
    try {
      const raw = await AsyncStorage.getItem(key)
      const parsed = deserializeValue<StorageValue<K>>(raw)
      if (parsed === null && defaultValue !== undefined) {
        return defaultValue
      }
      return parsed
    } catch {
      return defaultValue !== undefined ? defaultValue : null
    }
  },

  async set<K extends StorageKey>(
    key: K,
    value: StorageValue<K>
  ): Promise<void> {
    try {
      const serialized = serializeValue(value)
      await AsyncStorage.setItem(key, serialized)
    } catch {
      // Gracefully catch storage write failures
    }
  },

  async remove(key: StorageKey): Promise<void> {
    try {
      await AsyncStorage.removeItem(key)
    } catch {
      // Gracefully catch removal failures
    }
  },

  async deleteAll(): Promise<void> {
    try {
      await AsyncStorage.clear()
    } catch {
      // Gracefully catch clear failures
    }
  },

  async flush(): Promise<void> {
    return this.deleteAll()
  },
}

export function useStorage(): AppStorage {
  return storage
}

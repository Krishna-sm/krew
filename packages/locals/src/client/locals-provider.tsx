"use client"

import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react"

import {
  createSyncTranslator,
  type TranslatorInstance,
} from "../shared/create-translator"
import { preloadNamespaces } from "../shared/loader"
import { defaultResources } from "../shared/loaders"
import { defaultLocale, type Locale } from "../shared/locales"
import { namespaces, type Namespace } from "../shared/namespaces"
import type { TranslateFn } from "../shared/types"

export interface LocalsContextValue {
  locale: Locale
  setLocale: (nextLocale: Locale) => Promise<void>
  t: TranslateFn
  hasKey: (key: string) => boolean
  isPending: boolean
}

export const LocalsContext = createContext<LocalsContextValue | null>(null)

export interface LocalsProviderProps {
  children: React.ReactNode
  locale?: Locale
  initialResources?: Record<string, Record<string, unknown>>
  fallbackResources?: Record<string, Record<string, unknown>>
  onLocaleChange?: (locale: Locale) => void
}

export function LocalsProvider({
  children,
  locale: controlledLocale = defaultLocale,
  initialResources,
  fallbackResources,
  onLocaleChange,
}: LocalsProviderProps) {
  const [locale, setInternalLocale] = useState<Locale>(controlledLocale)
  const [resources, setResources] = useState<
    Record<string, Record<string, unknown>>
  >(
    () =>
      initialResources ??
      defaultResources[controlledLocale] ??
      defaultResources[defaultLocale]
  )
  const [fallbackData, setFallbackData] = useState<
    Record<string, Record<string, unknown>>
  >(() => fallbackResources ?? defaultResources[defaultLocale])
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setInternalLocale(controlledLocale)
    setResources(
      initialResources ??
        defaultResources[controlledLocale] ??
        defaultResources[defaultLocale]
    )
  }, [controlledLocale, initialResources])

  useEffect(() => {
    setFallbackData(fallbackResources ?? defaultResources[defaultLocale])
  }, [fallbackResources])

  const setLocale = useCallback(
    async (nextLocale: Locale) => {
      if (nextLocale === locale) return

      const nextResources =
        defaultResources[nextLocale] ??
        (await preloadNamespaces(
          nextLocale,
          namespaces as unknown as Namespace[]
        ))

      startTransition(() => {
        setInternalLocale(nextLocale)
        setResources(nextResources)
        onLocaleChange?.(nextLocale)
      })
    },
    [locale, onLocaleChange]
  )

  const translator: TranslatorInstance = useMemo(() => {
    return createSyncTranslator({
      locale,
      resources,
      fallbackResources: locale !== defaultLocale ? fallbackData : undefined,
    })
  }, [locale, resources, fallbackData])

  const value = useMemo<LocalsContextValue>(
    () => ({
      locale,
      setLocale,
      t: translator.t,
      hasKey: translator.hasKey,
      isPending,
    }),
    [locale, setLocale, translator, isPending]
  )

  return (
    <LocalsContext.Provider value={value}>{children}</LocalsContext.Provider>
  )
}

export interface TranslationEntry {
  key: string
  namespace: string
  subKey: string
  value: string
  alternateValues: Record<string, string>
  params: string[]
  filePath?: string
}

export interface LocalesRegistry {
  entries: Map<string, TranslationEntry>
  localesDir: string
  getEntry: (key: string) => TranslationEntry | undefined
  hasKey: (key: string) => boolean
  findSimilarKeys: (invalidKey: string, maxSuggestions?: number) => string[]
  reloadIfChanged: () => void
}

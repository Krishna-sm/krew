const store = new Map<string, string>()

export const getItem = async (key: string): Promise<string | null> => {
  return store.get(key) ?? null
}

export const setItem = async (key: string, value: string): Promise<void> => {
  store.set(key, value)
}

export const removeItem = async (key: string): Promise<void> => {
  store.delete(key)
}

export const clear = async (): Promise<void> => {
  store.clear()
}

export const getAllKeys = async (): Promise<string[]> => {
  return Array.from(store.keys())
}

export const multiGet = async (
  keys: readonly string[]
): Promise<readonly [string, string | null][]> => {
  return keys.map((key) => [key, store.get(key) ?? null] as const)
}

export const multiSet = async (
  keyValuePairs: readonly (readonly [string, string])[]
): Promise<void> => {
  for (const [key, value] of keyValuePairs) {
    store.set(key, value)
  }
}

export const multiRemove = async (keys: readonly string[]): Promise<void> => {
  for (const key of keys) {
    store.delete(key)
  }
}

export const resetMockAsyncStorage = (): void => {
  store.clear()
}

const AsyncStorage = {
  getItem,
  setItem,
  removeItem,
  clear,
  getAllKeys,
  multiGet,
  multiSet,
  multiRemove,
  resetMockAsyncStorage,
}

export default AsyncStorage

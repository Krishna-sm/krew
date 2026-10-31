const store = new Map<string, string>()

export async function getItemAsync(key: string): Promise<string | null> {
  return store.get(key) ?? null
}

export async function setItemAsync(key: string, value: string): Promise<void> {
  store.set(key, value)
}

export async function deleteItemAsync(key: string): Promise<void> {
  store.delete(key)
}

export function getItem(key: string): string | null {
  return store.get(key) ?? null
}

export function setItem(key: string, value: string): void {
  store.set(key, value)
}

export async function isAvailableAsync(): Promise<boolean> {
  return true
}

export function resetMockStore(): void {
  store.clear()
}

export default {
  getItemAsync,
  setItemAsync,
  deleteItemAsync,
  getItem,
  setItem,
  isAvailableAsync,
  resetMockStore,
}

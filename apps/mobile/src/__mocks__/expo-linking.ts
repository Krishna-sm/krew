export function createURL(path: string = ""): string {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path
  return `krew://${cleanPath}`
}

export function openURL(_url: string): Promise<boolean> {
  return Promise.resolve(true)
}

export function canOpenURL(_url: string): Promise<boolean> {
  return Promise.resolve(true)
}

export function addEventListener() {
  return { remove: () => {} }
}

export default {
  createURL,
  openURL,
  canOpenURL,
  addEventListener,
}

export interface BrandAssets {
  name: string
  icon: number
  splashIcon: number
  favicon: number
  androidForeground: number
  androidBackground: number
  androidMonochrome: number
}

export const BRAND: BrandAssets = {
  name: "Krew",
  icon: require("../assets/icon.png"),
  splashIcon: require("../assets/splash-icon.png"),
  favicon: require("../assets/favicon.png"),
  androidForeground: require("../assets/android-icon-foreground.png"),
  androidBackground: require("../assets/android-icon-background.png"),
  androidMonochrome: require("../assets/android-icon-monochrome.png"),
}

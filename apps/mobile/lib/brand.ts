import type { ImageSourcePropType } from "react-native"

export interface BrandAssets {
  name: string
  icon: ImageSourcePropType
  splashIcon: ImageSourcePropType
  favicon: ImageSourcePropType
  androidForeground: ImageSourcePropType
  androidBackground: ImageSourcePropType
  androidMonochrome: ImageSourcePropType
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

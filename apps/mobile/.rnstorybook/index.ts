import AsyncStorage from "@react-native-async-storage/async-storage"

import { view } from "./storybook.requires"

const StorybookUIRoot = view.getStorybookUI({
  initialSelection: "welcome--overview",
  shouldPersistSelection: true,
  storage: {
    getItem: AsyncStorage.getItem,
    setItem: AsyncStorage.setItem,
  },
})

export default StorybookUIRoot

# @krew/locals

Monorepo-wide, type-safe, feature-namespaced local JSON internationalization package for Next.js (Admin Web), Expo / React Native (Mobile), and Hono (API).

## Architecture

- **`@krew/locals` (Shared Core)**: Locales, namespaces, JSON resources, and pure synchronous resolver.
- **`@krew/locals/client`**: Strictly React components — `<LocalsProvider>` and `useT()`.
- **`@krew/locals/server`**: Server-side request-scoped translator, RSC preloader, Hono middleware, and key/param validators.

## Usage

### 1. Next.js App Router (Admin Web)

Server Component (preloading):

```tsx
import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { getResources } from "@krew/locals/server"

import { LoginView } from "./login-view"

export default async function LoginPage() {
  const initialData = await getResources({
    locale: locales[0],
    namespaces: ["common", "auth"],
  })

  return (
    <LocalsProvider
      locale={initialData.locale}
      initialResources={initialData.resources}
      fallbackResources={initialData.fallbackResources}
    >
      <LoginView />
    </LocalsProvider>
  )
}
```

Client Component:

```tsx
"use client"

import { useT } from "@krew/locals/client"

export function LoginView() {
  const { t } = useT()

  return (
    <div>
      <h1>{t("auth.title")}</h1>
      <p>{t("auth.subtitle")}</p>
    </div>
  )
}
```

### 2. Expo (Mobile App)

Root Layout (`app/_layout.tsx`):

```tsx
import { preloadNamespaces } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { Slot } from "expo-router"
import { useEffect, useState } from "react"

export default function RootLayout() {
  const [initialData, setInitialData] = useState<Record<
    string,
    Record<string, unknown>
  > | null>(null)

  useEffect(() => {
    preloadNamespaces(locales[0], ["common", "auth"]).then(setInitialData)
  }, [])

  if (!initialData) return null

  return (
    <LocalsProvider locale={locales[0]} initialResources={initialData}>
      <Slot />
    </LocalsProvider>
  )
}
```

Screen Component (pure UI, only `useT()`):

```tsx
import { useT } from "@krew/locals/client"
import { View, Text } from "react-native"

export default function LoginScreen() {
  const { t } = useT()

  return (
    <View>
      <Text>{t("auth.title")}</Text>
    </View>
  )
}
```

### 3. Hono API

```typescript
import {
  honoLocalsMiddleware,
  getLocals,
  type LocalsVariables,
} from "@krew/locals/server"
import { Hono } from "hono"

type AppEnv = {
  Variables: LocalsVariables
}

const app = new Hono<AppEnv>()

app.use(
  "*",
  honoLocalsMiddleware({
    namespaces: ["common", "auth"],
  })
)

app.get("/auth/status", (c) => {
  const { t, locale } = getLocals(c)
  return c.json({
    locale,
    title: t("auth.title"),
  })
})
```

## Validation

Verify parity and placeholder consistency across all locale JSON files:

```bash
bun run locals:check
```

import type { Context, MiddlewareHandler } from "hono"

import type { Locale } from "../shared/locales"
import type { Namespace } from "../shared/namespaces"
import type { TranslateFn } from "../shared/types"
import { createTranslator } from "./create-translator"
import { resolveRequestLocale } from "./validation"

export interface LocalsVariables {
  locale: Locale
  t: TranslateFn
}

export interface HonoLocalsOptions {
  namespaces: readonly Namespace[]
  headerName?: string
}

export function honoLocalsMiddleware(
  options: HonoLocalsOptions
): MiddlewareHandler {
  const { namespaces, headerName = "x-krew-locale" } = options

  return async (c: Context, next) => {
    const customHeader = c.req.header(headerName)
    const resolvedLocale = resolveRequestLocale(
      customHeader,
      c.req.header("accept-language")
    )

    const translator = await createTranslator({
      locale: resolvedLocale,
      namespaces,
    })

    c.set("locale", resolvedLocale)
    c.set("t", translator.t)

    await next()
  }
}

export function getLocals(c: Context): LocalsVariables {
  return {
    locale: c.get("locale") as Locale,
    t: c.get("t") as TranslateFn,
  }
}

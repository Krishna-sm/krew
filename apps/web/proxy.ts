import { NextResponse, type NextRequest } from "next/server"

const AUTH_ROUTES = ["/login", "/verify-otp"]

export async function checkSession(request: NextRequest): Promise<boolean> {
  const sessionToken =
    request.cookies.get("better-auth.session_token")?.value ??
    request.cookies.get("__Secure-better-auth.session_token")?.value

  if (!sessionToken) {
    return false
  }

  const apiUrl = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL

  if (!apiUrl) {
    return true
  }

  try {
    const cookieHeader = request.headers.get("cookie") ?? ""
    const res = await fetch(`${apiUrl}/api/auth/get-session`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (!res.ok) {
      return false
    }

    const data = (await res.json()) as {
      session?: unknown
      user?: unknown
    } | null
    return Boolean(data?.session && data?.user)
  } catch {
    // If the API is unreachable, fall back to cookie presence
    return true
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )

  const hasSession = await checkSession(request)

  if (!hasSession && !isAuthRoute) {
    const loginUrl = new URL("/login", request.url)
    return NextResponse.redirect(loginUrl)
  }

  if (hasSession && isAuthRoute) {
    const homeUrl = new URL("/", request.url)
    return NextResponse.redirect(homeUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?)$).*)",
  ],
}

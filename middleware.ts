import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Public routes - skip auth check entirely
  if (pathname === "/login" || pathname.startsWith("/api/auth") || pathname === "/") {
    return NextResponse.next()
  }

  // For protected routes, check session with timeout
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  try {
    // Add timeout to prevent hanging
    const sessionPromise = supabase.auth.getSession()
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Auth timeout")), 3000)
    )

    const {
      data: { session },
    } = await Promise.race([sessionPromise, timeoutPromise]) as Awaited<
      ReturnType<typeof supabase.auth.getSession>
    >

    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url))
    }
  } catch (error) {
    // If auth check fails or times out, allow through (page will handle auth)
    // This prevents middleware from blocking the entire app
    console.warn("Middleware auth check failed:", error)
  }

  return res
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|icons|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}


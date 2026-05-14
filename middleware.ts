import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Look for Supabase auth cookie (format: sb-<project-ref>-auth-token)
  const hasSession = req.cookies.getAll().some(
    (c) => c.name.startsWith('sb-') && c.name.endsWith('-auth-token') && c.value
  )

  // Unauthenticated users trying to access protected routes → send to login
  if (!hasSession && (pathname.startsWith('/dashboard') || pathname.startsWith('/journey'))) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Authenticated users trying to access login → send to dashboard
  if (hasSession && pathname.startsWith('/login')) {
    const url = req.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/journey/:path*', '/login'],
}

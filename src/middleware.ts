
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for the Dhaka Windows Admin system.
 * We no longer redirect /admin to /login here because the auth is handled inside the /admin page itself.
 */
export function middleware(request: NextRequest) {
  const session = request.cookies.get('dw-admin-session');
  const { pathname } = request.nextUrl;

  // If already has session and trying to access /login, go to /admin
  if (pathname === '/login') {
    if (session && session.value) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/login'],
};

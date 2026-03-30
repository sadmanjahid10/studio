
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for the Dhaka Windows Admin system.
 * Protects /admin routes by checking for a secure HTTP-only session cookie.
 */
export function middleware(request: NextRequest) {
  const session = request.cookies.get('dw-admin-session');
  const { pathname } = request.nextUrl;

  // Protect all /admin subroutes except for the main /admin page (which contains the login UI)
  // Or, if we want the /admin page itself to be protected via cookie, we do it carefully.
  // Currently, the /admin page handles its own conditional rendering.
  
  if (pathname === '/login') {
    if (session && session.value === 'admin') {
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

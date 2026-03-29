
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware to protect the /admin route at the edge.
 * Checks for a secure session cookie before allowing access.
 */
export function middleware(request: NextRequest) {
  const session = request.cookies.get('dw-admin-session');
  const { pathname } = request.nextUrl;

  // Protect all routes starting with /admin
  if (pathname.startsWith('/admin')) {
    if (!session) {
      // If no valid session cookie, redirect to login
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

// Config to limit middleware to specific paths
export const config = {
  matcher: ['/admin/:path*'],
};

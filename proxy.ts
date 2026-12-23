import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, validSession } from './lib/admin-auth';

// Semua halaman dan API dashboard butuh sesi. Tanpa ADMIN_PASSWORD, semuanya tetap terkunci.
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === '/admin/login' || pathname === '/admin/session') return NextResponse.next();
  if (await validSession(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if (pathname.startsWith('/api/')) return new NextResponse('Unauthorized', { status: 401 });
  const login = req.nextUrl.clone();
  login.pathname = '/admin/login';
  login.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(login);
}

export const config = { matcher: ['/admin/:path*', '/keystatic/:path*', '/api/keystatic/:path*'] };

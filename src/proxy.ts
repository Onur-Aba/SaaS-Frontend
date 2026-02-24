import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale } from './i18n/settings';

const handleI18nRouting = createMiddleware({
  locales,
  defaultLocale,
  localeDetection: true
});

export default function middleware(req: NextRequest) {
  const token = req.cookies.get('accessToken')?.value;
  const refreshToken = req.cookies.get('refreshToken')?.value;
  const { pathname } = req.nextUrl;

  const isProtectedRoute = pathname.includes('/dashboard');
  const isAuthRoute = pathname.includes('/login') || pathname.includes('/register') || pathname.includes('/verify-email');

  // =========================================================================
  // 1. KORUMALI SAYFA KONTROLÜ (DÖNGÜSÜZ YAPI)
  // =========================================================================
  if (isProtectedRoute && !token) {
    // Sadece Refresh Token varsa yenilemeye git
    if (refreshToken) {
      const refreshUrl = new URL(`/api/auth/refresh?redirect=${pathname}`, req.url);
      return NextResponse.redirect(refreshUrl);
    }
    // İkisi de yoksa temiz bir şekilde Login'e yolla
    req.nextUrl.pathname = '/login';
    return handleI18nRouting(req);
  }

  // =========================================================================
  // 2. GİRİŞ YAPMIŞ KULLANICIYI DASHBOARD'A YÖNLENDİR
  // =========================================================================
  if (isAuthRoute && token) {
    req.nextUrl.pathname = '/dashboard';
    return handleI18nRouting(req);
  }

  // 3. Normal Yönlendirme
  return handleI18nRouting(req);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
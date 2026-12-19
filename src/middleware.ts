import createIntlMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import {
  LOCALE_PREFERENCE_KEY,
  resolvePreferredLocale,
} from "@/lib/locale-preference";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { verifyDemoToken } from "@/lib/admin/demo-token";
import { updateSession } from "@/lib/supabase/middleware";

const intlMiddleware = createIntlMiddleware(routing);

const ADMIN_LOGIN_PATTERN =
  /^\/(en|ar)\/admin\/login\/?$/;
const ADMIN_PROTECTED_PATTERN = /^\/(en|ar)\/admin(\/.*)?$/;

function stripLocalePrefix(pathname: string): string {
  const match = pathname.match(/^\/(en|ar)(\/.*)?$/);
  if (!match) {
    return pathname;
  }
  return match[2] ?? "/";
}

export async function middleware(request: NextRequest) {
  const { response: supabaseResponse, user } = await updateSession(request);
  const pathname = request.nextUrl.pathname;

  // First visit / bare root: Arabic by default, English if previously chosen.
  if (pathname === "/") {
    const preferred = resolvePreferredLocale(
      request.cookies.get(LOCALE_PREFERENCE_KEY)?.value
    );
    const url = request.nextUrl.clone();
    url.pathname = `/${preferred}`;
    return NextResponse.redirect(url);
  }

  const isAdminRoute =
    ADMIN_PROTECTED_PATTERN.test(pathname) &&
    !ADMIN_LOGIN_PATTERN.test(pathname);
  const demoAdmin = await verifyDemoToken(
    request.cookies.get("bb_admin_demo")?.value
  );

  const needsAdminProtection =
    isAdminRoute && (isSupabaseConfigured() ? !user : !demoAdmin);

  if (needsAdminProtection) {
    const locale =
      pathname.match(/^\/(en|ar)\//)?.[1] ?? routing.defaultLocale;
    const loginUrl = new URL(`/${locale}/admin/login`, request.url);
    loginUrl.searchParams.set(
      "redirectTo",
      stripLocalePrefix(pathname) || "/admin"
    );
    return NextResponse.redirect(loginUrl);
  }

  const intlResponse = intlMiddleware(request);

  supabaseResponse.cookies.getAll().forEach((cookie) => {
    intlResponse.cookies.set(cookie.name, cookie.value, {
      path: cookie.path,
      domain: cookie.domain,
      expires: cookie.expires,
      maxAge: cookie.maxAge,
      httpOnly: cookie.httpOnly,
      secure: cookie.secure,
      sameSite: cookie.sameSite,
    });
  });

  return intlResponse;
}

export const config = {
  matcher: [
    "/((?!api|_next|_vercel|.*\\..*).*)",
    "/",
    "/(en|ar)/:path*",
  ],
};
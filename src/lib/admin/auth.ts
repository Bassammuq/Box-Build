import { cookies } from "next/headers";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { AppLocale } from "@/i18n/routing";
import {
  createDemoToken,
  getAdminEmail,
  verifyDemoToken,
} from "@/lib/admin/demo-token";

export const DEMO_COOKIE_NAME = "bb_admin_demo";
export const DEMO_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export type AdminSession = {
  email: string;
  demo: boolean;
  userId?: string;
};

export async function isDemoAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifyDemoToken(cookieStore.get(DEMO_COOKIE_NAME)?.value);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.email) {
        // Authenticated is not enough: the profile must carry an admin/editor role
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();
        if (profile && (profile.role === "admin" || profile.role === "editor")) {
          return {
            email: user.email,
            demo: false,
            userId: user.id,
          };
        }
      }
    }
    // Demo cookie must never grant access once Supabase is configured
    return null;
  }

  if (await isDemoAdmin()) {
    return { email: getAdminEmail() ?? "demo@boxbuild.local", demo: true };
  }

  return null;
}

export async function requireAdmin(locale: AppLocale): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect({ href: "/admin/login", locale });
  }
  return session!;
}

export async function setDemoAdminCookie(): Promise<void> {
  const token = await createDemoToken(DEMO_COOKIE_MAX_AGE);
  if (!token) return;
  const cookieStore = await cookies();
  cookieStore.set(DEMO_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DEMO_COOKIE_MAX_AGE,
  });
}

export async function clearDemoAdminCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_COOKIE_NAME);
}
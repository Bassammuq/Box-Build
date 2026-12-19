"use client";

import { Globe, LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { logoutAction } from "@/lib/admin/actions";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { AdminSession } from "@/lib/admin/auth";
import { cn } from "@/lib/utils";

type AdminTopbarProps = {
  session: AdminSession;
  showDemoBanner?: boolean;
};

export function AdminTopbar({ session, showDemoBanner }: AdminTopbarProps) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logoutAction();
    router.push("/admin/login");
    router.refresh();
  }

  function switchLocale(next: "en" | "ar") {
    router.replace(pathname, { locale: next });
  }

  // Demo banner/badge are local-development hints only; hidden on the live site.
  const isDev = process.env.NODE_ENV !== "production";
  const demo =
    isDev &&
    (showDemoBanner ??
      (session.demo || (!isSupabaseConfigured() && session.demo)));

  return (
    <header className="border-b border-border bg-white">
      {demo ? (
        <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          {t("demoMode")}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <p className="text-sm text-charcoal-400">
          <span className="font-medium text-charcoal">{session.email}</span>
          {session.demo && isDev ? (
            <span className="ms-2 rounded bg-charcoal/10 px-2 py-0.5 text-[10px] uppercase">
              {t("shell.demo")}
            </span>
          ) : null}
        </p>
        <div className="flex items-center gap-2">
          <MotionLocaleSwitch locale={locale} onSwitch={switchLocale} t={t} />
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal transition hover:border-brand hover:text-brand"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            {t("nav.logout")}
          </button>
        </div>
      </div>
    </header>
  );
}

function MotionLocaleSwitch({
  locale,
  onSwitch,
  t,
}: {
  locale: string;
  onSwitch: (l: "en" | "ar") => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div
      className="inline-flex items-center gap-1 rounded-sm border border-border p-0.5"
      role="group"
      aria-label={t("nav.viewSite")}
    >
      <Globe className="mx-1 h-4 w-4 text-charcoal-400" aria-hidden />
      {(["en", "ar"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => onSwitch(code)}
          className={cn(
            "rounded-sm px-2.5 py-1.5 text-xs font-semibold uppercase",
            locale === code ? "bg-brand text-white" : "text-charcoal-400 hover:text-charcoal"
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
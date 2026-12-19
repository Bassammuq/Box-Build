"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { writeLocalePreference } from "@/lib/locale-preference";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");

  function switchLocale(next: AppLocale) {
    if (next === locale) return;
    writeLocalePreference(next);
    // Preserve query string (e.g. project filters) while staying on this page.
    const query =
      typeof window !== "undefined" ? window.location.search : "";
    const href = query ? `${pathname}${query}` : pathname;
    router.replace(href, { locale: next });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-sm border border-charcoal/15 bg-white p-0.5 text-xs font-semibold uppercase tracking-wider",
        className
      )}
      role="group"
      aria-label={t("language")}
    >
      {routing.locales.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => switchLocale(code)}
          className={cn(
            "rounded-sm px-2.5 py-1.5 transition-colors",
            locale === code
              ? "bg-charcoal text-white"
              : "text-charcoal-400 hover:text-charcoal"
          )}
        >
          {code === "en" ? "EN" : "AR"}
        </button>
      ))}
    </div>
  );
}

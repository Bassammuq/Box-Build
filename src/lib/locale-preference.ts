import type { AppLocale } from "@/i18n/routing";

/** Cookie + localStorage key for the visitor's language preference. */
export const LOCALE_PREFERENCE_KEY = "bb_locale";

export const LOCALE_PREFERENCE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export function isAppLocale(value: string | null | undefined): value is AppLocale {
  return value === "ar" || value === "en";
}

/** Resolve preferred locale: stored English wins; otherwise Arabic. */
export function resolvePreferredLocale(
  stored: string | null | undefined
): AppLocale {
  return stored === "en" ? "en" : "ar";
}

export function readLocalePreference(): AppLocale | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(LOCALE_PREFERENCE_KEY);
    return isAppLocale(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeLocalePreference(locale: AppLocale): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_PREFERENCE_KEY, locale);
  } catch {
    // Ignore private-mode / blocked storage.
  }

  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${LOCALE_PREFERENCE_KEY}=${locale}; Path=/; Max-Age=${LOCALE_PREFERENCE_MAX_AGE}; SameSite=Lax${secure}`;
}

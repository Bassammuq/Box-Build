"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import {
  LOCALE_PREFERENCE_KEY,
  readLocalePreference,
  writeLocalePreference,
} from "@/lib/locale-preference";

/**
 * Keeps localStorage and the bb_locale cookie aligned with the active locale
 * so the next root visit (`/`) opens in the visitor's last choice.
 */
export function LocalePreferenceSync() {
  const locale = useLocale() as AppLocale;

  useEffect(() => {
    const stored = readLocalePreference();
    if (stored) {
      // Refresh cookie from localStorage so middleware can honor it on `/`.
      writeLocalePreference(stored);
      return;
    }

    // No stored preference yet — seed from the current page locale only when
    // the visitor already navigated to a language-prefixed URL (cookie may be
    // empty on first AR load; leaving it empty keeps Arabic as the default).
    try {
      const cookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${LOCALE_PREFERENCE_KEY}=`))
        ?.split("=")[1];
      if (cookie === "en" || cookie === "ar") {
        writeLocalePreference(cookie);
      } else if (locale === "en") {
        // Visiting an English URL without a preference still remembers EN.
        writeLocalePreference("en");
      }
    } catch {
      // Ignore storage errors.
    }
  }, [locale]);

  return null;
}

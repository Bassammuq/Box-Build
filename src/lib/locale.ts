import type { AppLocale } from "@/i18n/routing";

export function pickLocale<T, K extends string = string>(
  obj: T,
  field: K,
  locale: AppLocale
): string {
  const record = obj as Record<string, unknown>;
  const localized = record[`${field}_${locale}`];
  if (typeof localized === "string" && localized.trim().length > 0) {
    return localized;
  }

  const english = record[`${field}_en`];
  return typeof english === "string" ? english : "";
}
"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { loginAction, type ActionResult } from "@/lib/admin/actions";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { FormField } from "@/components/admin/FormField";

const initial: ActionResult | null = null;

export function AdminLoginForm() {
  const t = useTranslations("admin.login");
  const tDemo = useTranslations("admin");
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(loginAction, initial);

  useEffect(() => {
    if (state?.success) {
      const redirectTo = searchParams.get("redirectTo") ?? `/${locale}/admin`;
      router.push(redirectTo);
      router.refresh();
    }
  }, [state, router, searchParams, locale]);

  const supabaseOn = isSupabaseConfigured();
  // Demo hints are for local development only — never shown on the live site.
  const showDemoHint = !supabaseOn && process.env.NODE_ENV !== "production";

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <p className="section-eyebrow justify-center text-brand">BOX BUILD</p>
        <h1 className="font-display text-2xl font-semibold text-charcoal">{t("title")}</h1>
        <p className="mt-2 text-sm text-charcoal-400">{t("subtitle")}</p>
      </div>
      {showDemoHint ? (
        <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {tDemo("demoMode")} {t("demoHint")} (password: <code className="font-mono">admin123</code>)
        </p>
      ) : null}
      <form action={formAction} className="admin-card space-y-4">
        <FormField
          label={t("email")}
          name="email"
          type="email"
          required
          placeholder="admin@boxbuild.info"
        />
        <FormField
          label={t("password")}
          name="password"
          type="password"
          required
        />
        {state && !state.success ? (
          <p className="text-sm text-red-600">{t("error")}</p>
        ) : null}
        <button type="submit" className="btn-primary w-full !py-3" disabled={pending}>
          {pending ? t("submitting") : showDemoHint ? t("demoSubmit") : t("submit")}
        </button>
      </form>
    </div>
  );
}
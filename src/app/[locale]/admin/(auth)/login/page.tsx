import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/admin/auth";
import type { AppLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await getAdminSession();
  if (session) {
    redirect({ href: "/admin", locale: locale as AppLocale });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-grid-soft px-4 py-12">
      <Suspense fallback={<p className="text-sm text-charcoal-400">…</p>}>
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { requireAdmin } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { AppLocale } from "@/i18n/routing";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await requireAdmin(locale as AppLocale);

  return (
    <div className="flex min-h-screen bg-[var(--surface)]">
      <div className="hidden md:flex">
        <AdminSidebar />
      </div>
      <div className="flex min-h-screen flex-1 flex-col">
        <div className="border-b border-border bg-white px-4 py-2 md:hidden">
          <AdminMobileNav />
        </div>
        <AdminTopbar
          session={session}
          showDemoBanner={session.demo || !isSupabaseConfigured()}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
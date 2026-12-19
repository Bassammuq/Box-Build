"use client";

import {
  Building2,
  FileText,
  FolderKanban,
  Images,
  LayoutDashboard,
  Mail,
  Settings,
  Users,
  Wrench,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, labelKey: "overview" as const },
  { href: "/admin/projects", icon: FolderKanban, labelKey: "projects" as const },
  { href: "/admin/services", icon: Wrench, labelKey: "services" as const },
  { href: "/admin/clients", icon: Users, labelKey: "clients" as const },
  { href: "/admin/media", icon: Images, labelKey: "media" as const },
  { href: "/admin/messages", icon: Mail, labelKey: "messages" as const },
  { href: "/admin/content", icon: FileText, labelKey: "content" as const },
  { href: "/admin/settings", icon: Settings, labelKey: "settings" as const },
];

export function AdminSidebar() {
  const t = useTranslations("admin.nav");
  const tShell = useTranslations("admin.shell");
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-e border-border bg-charcoal text-white">
      <div className="flex items-center gap-2 border-b border-white/10 px-5 py-5">
        <Building2 className="h-7 w-7 text-brand" aria-hidden />
        <div>
          <p className="font-display text-sm font-semibold leading-tight">BOX BUILD</p>
          <p className="text-[10px] uppercase tracking-widest text-white/60">{tShell("admin")}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        {navItems.map(({ href, icon: Icon, labelKey }) => {
          const active =
            href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-brand text-white"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
              {t(labelKey)}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          className="text-xs font-medium text-brand-200 hover:text-white"
        >
          {t("viewSite")}
        </Link>
      </div>
    </aside>
  );
}
"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export function AdminMobileNav() {
  const t = useTranslations("admin.shell");
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-sm border border-border bg-white px-3 py-2 text-xs font-semibold uppercase"
        onClick={() => setOpen(true)}
        aria-expanded={open}
      >
        <Menu className="h-4 w-4" aria-hidden />
        {t("menu")}
      </button>
      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-charcoal/50"
            aria-label={t("closeMenu")}
            onClick={() => setOpen(false)}
          />
          <div className="fixed inset-y-0 start-0 z-50 shadow-xl">
            <AdminSidebar />
            <button
              type="button"
              className="absolute end-3 top-3 rounded-full bg-white/15 p-1 text-white"
              aria-label={t("closeMenu")}
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

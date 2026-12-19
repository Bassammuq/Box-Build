"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Service } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { pickLocale } from "@/lib/locale";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { X } from "lucide-react";

const navItems = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/projects", key: "projects" },
  { href: "/contact", key: "contact" },
] as const;

type MobileNavProps = {
  open: boolean;
  onClose: () => void;
  services: Service[];
  locale: AppLocale;
  logoSrc?: string;
};

export function MobileNav({
  open,
  onClose,
  services,
  locale,
  logoSrc = "/logo.png",
}: MobileNavProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label={t("closeMenu")}
            className="fixed inset-0 z-40 bg-charcoal/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 end-0 z-50 flex w-full max-w-sm flex-col border-s border-border bg-white shadow-none lg:hidden"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <Link href="/" onClick={onClose} className="relative block h-9 w-36">
                <Image
                  src={logoSrc}
                  alt="BOX BUILD"
                  fill
                  className="object-contain object-start"
                  sizes="144px"
                />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-sm p-2 text-charcoal hover:bg-surface"
                aria-label={t("closeMenu")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-6">
              <ul className="space-y-1">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "block rounded-sm px-3 py-3 text-sm font-semibold uppercase tracking-wider transition-colors",
                        isActive(item.href)
                          ? "bg-brand/10 text-brand"
                          : "text-charcoal hover:bg-surface"
                      )}
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                ))}
                <li>
                  <p className="px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-widest text-charcoal-300">
                    {t("services")}
                  </p>
                  <ul className="space-y-0.5">
                    {services.map((service) => (
                      <li key={service.id}>
                        <Link
                          href={`/services/${service.slug}`}
                          onClick={onClose}
                          className="block rounded-sm px-3 py-2.5 text-sm text-charcoal-400 hover:bg-surface hover:text-charcoal"
                        >
                          {pickLocale(service, "title", locale)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              </ul>
            </nav>
            <div className="space-y-4 border-t border-border p-5">
              <LanguageSwitcher className="w-full justify-center" />
              <Link
                href="/contact"
                onClick={onClose}
                className="btn-primary w-full text-center"
              >
                {t("requestQuote")}
              </Link>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
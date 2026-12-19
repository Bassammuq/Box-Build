"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { fadeIn, slideUp } from "@/lib/motion";
import { pickLocale } from "@/lib/locale";
import type { Service } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileNav } from "./MobileNav";

const mainLinks = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/projects", key: "projects" },
  { href: "/contact", key: "contact" },
] as const;

type HeaderProps = {
  services: Service[];
  logoSrc?: string;
};

export function Header({
  services,
  logoSrc = "/logo.png",
}: HeaderProps) {
  const t = useTranslations("nav");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!servicesOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setServicesOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [servicesOpen]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const servicesActive =
    pathname === "/services" || pathname.startsWith("/services/");

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 border-b transition-colors duration-300",
          scrolled
            ? "border-border bg-white/95 backdrop-blur-md"
            : "border-transparent bg-white"
        )}
      >
        <div className="container-site flex h-[5rem] items-center justify-between gap-4 md:h-[5.5rem]">
          <Link href="/" className="block shrink-0">
            <Image
              src={logoSrc}
              alt="BOX BUILD CONSTRUCTION"
              width={1024}
              height={929}
              priority
              className="h-16 w-auto md:h-[4.5rem]"
              sizes="(max-width: 768px) 71px, 79px"
            />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label={t("mainNav")}>
            {mainLinks.slice(0, 2).map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                active={isActive(item.href)}
              >
                {t(item.key)}
              </NavLink>
            ))}

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-1 rounded-sm px-3 py-2 text-sm font-semibold uppercase tracking-wider transition-colors",
                  servicesActive
                    ? "text-brand"
                    : "text-charcoal hover:text-brand"
                )}
                aria-expanded={servicesOpen}
                aria-haspopup="true"
                onClick={() => setServicesOpen((v) => !v)}
              >
                {t("services")}
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    servicesOpen && "rotate-180"
                  )}
                />
              </button>
              <AnimatePresence>
                {servicesOpen ? (
                  <motion.div
                    className="absolute start-0 top-full z-50 mt-2 w-72 border border-border bg-white py-2 shadow-sm"
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    variants={fadeIn}
                  >
                    <motion.ul variants={slideUp} initial="hidden" animate="visible">
                      <li>
                        <Link
                          href="/services"
                          className="block px-4 py-2.5 text-sm font-semibold text-charcoal hover:bg-surface hover:text-brand"
                          onClick={() => setServicesOpen(false)}
                        >
                          {t("services")}
                        </Link>
                      </li>
                      {services.map((service) => (
                        <li key={service.id}>
                          <Link
                            href={`/services/${service.slug}`}
                            className="block px-4 py-2.5 text-sm text-charcoal-400 hover:bg-surface hover:text-charcoal"
                            onClick={() => setServicesOpen(false)}
                          >
                            {pickLocale(service, "title", locale)}
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {mainLinks.slice(2).map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                active={isActive(item.href)}
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitcher />
            <Link href="/contact" className="btn-primary shrink-0 !py-2.5 !text-xs">
              {t("requestQuote")}
            </Link>
          </div>

          <button
            type="button"
            className="rounded-sm p-2 text-charcoal hover:bg-surface lg:hidden"
            aria-label={t("openMenu")}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        services={services}
        locale={locale}
        logoSrc={logoSrc}
      />
    </>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative rounded-sm px-3 py-2 text-sm font-semibold uppercase tracking-wider transition-colors",
        active ? "text-brand" : "text-charcoal hover:text-brand"
      )}
    >
      {children}
      {active ? (
        <span className="absolute inset-x-3 -bottom-px h-0.5 bg-brand" aria-hidden />
      ) : null}
    </Link>
  );
}
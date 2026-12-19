import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSiteImage, getSiteSettings, getSocialLinks } from "@/lib/data/queries";
import { SocialIcon } from "@/components/ui/SocialIcons";
import type { AppLocale } from "@/i18n/routing";

const footerLinks = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/services", key: "services" },
  { href: "/projects", key: "projects" },
  { href: "/contact", key: "contact" },
] as const;

const legalLinks = [
  { href: "/terms", key: "terms" },
  { href: "/privacy", key: "privacy" },
] as const;

type FooterProps = {
  locale: AppLocale;
};

export async function Footer({ locale }: FooterProps) {
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const [settings, socialLinks, logoUrl] = await Promise.all([
    getSiteSettings(),
    getSocialLinks(),
    getSiteImage("brand.logo"),
  ]);

  const companyName =
    locale === "ar" ? settings.company_name_ar : settings.company_name_en;
  const address =
    locale === "ar" ? settings.address_ar : settings.address_en;

  return (
    <footer className="border-t border-border bg-charcoal text-white">
      <div className="container-site section-padding !py-14 md:!py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Link href="/" className="mb-6 block shrink-0">
              <Image
                src={logoUrl || "/logo.png"}
                alt={companyName}
                width={1024}
                height={929}
                className="h-16 w-auto brightness-0 invert md:h-[4.5rem]"
                sizes="(max-width: 768px) 71px, 79px"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/70">
              {t("tagline")}
            </p>
            <p className="mt-2 text-xs text-white/50">{companyName}</p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-brand-300">
              {t("quickLinks")}
            </h3>
            <ul className="mt-4 space-y-2">
              {footerLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/75 transition hover:text-white"
                  >
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-brand-300">
              {t("contact")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              {settings.phone ? (
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="hover:text-white"
                  >
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-white"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
              {address ? <li>{address}</li> : null}
            </ul>
            {socialLinks.length > 0 ? (
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
                  {t("followUs")}
                </p>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {socialLinks.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-brand-300"
                      >
                        <SocialIcon name={link.icon} className="h-4 w-4" />
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-8 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t("company")}. {t("rights")}
          </p>
          <nav
            aria-label={t("legalNav")}
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {legalLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-white/70 transition-colors duration-300 hover:text-brand-300"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

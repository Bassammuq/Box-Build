import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SocialIcon } from "@/components/ui/SocialIcons";
import type { SiteSettings, SocialLink } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";

type SiteInfoCardProps = {
  settings: SiteSettings;
  socialLinks: SocialLink[];
  locale: AppLocale;
};

export async function SiteInfoCard({
  settings,
  socialLinks,
  locale,
}: SiteInfoCardProps) {
  const t = await getTranslations("admin");
  const companyName =
    locale === "ar" ? settings.company_name_ar : settings.company_name_en;
  const address =
    locale === "ar" ? settings.address_ar : settings.address_en;

  const published = socialLinks.filter((link) => link.is_published);

  return (
    <section className="admin-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">
            {t("overview.siteInfo")}
          </h2>
          <p className="mt-1 text-sm text-charcoal-400">
            {t("overview.siteInfoHint")}
          </p>
        </div>
        <Link
          href="/admin/settings"
          className="text-xs font-semibold uppercase tracking-wider text-brand hover:text-brand-600"
        >
          {t("overview.editSettings")}
        </Link>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
            {t("settings.companyEn")}
          </dt>
          <dd className="mt-1 text-sm font-medium text-charcoal">{companyName}</dd>
        </div>
        {settings.phone ? (
          <div className="flex gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                {t("settings.phone")}
              </dt>
              <dd className="mt-1 text-sm text-charcoal">{settings.phone}</dd>
            </div>
          </div>
        ) : null}
        {settings.email ? (
          <div className="flex gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                {t("settings.email")}
              </dt>
              <dd className="mt-1 text-sm text-charcoal">{settings.email}</dd>
            </div>
          </div>
        ) : null}
        {address ? (
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                {t("settings.addressEn")}
              </dt>
              <dd className="mt-1 text-sm text-charcoal">{address}</dd>
            </div>
          </div>
        ) : null}
        {settings.website ? (
          <div className="flex gap-3">
            <Globe className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                {t("settings.website")}
              </dt>
              <dd className="mt-1 text-sm">
                <a
                  href={settings.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand hover:underline"
                >
                  {settings.website.replace(/^https?:\/\//, "")}
                </a>
              </dd>
            </div>
          </div>
        ) : null}
      </dl>

      <div className="mt-6 border-t border-border pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
          {t("settings.socialHeading")}
        </h3>
        {published.length === 0 ? (
          <p className="mt-2 text-sm text-charcoal-400">{t("overview.noSocial")}</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-3">
            {published.map((link) => (
              <li key={link.id}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-sm text-charcoal transition hover:border-brand hover:text-brand"
                >
                  <SocialIcon name={link.icon} className="h-4 w-4 text-brand" />
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

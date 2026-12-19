import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactMap } from "@/components/contact/ContactMap";
import {
  getServices,
  getSiteImage,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/data/queries";
import { socialHandleFromUrl } from "@/lib/social";
import { SocialIcon } from "@/components/ui/SocialIcons";
import type { AppLocale } from "@/i18n/routing";
import { Mail, MapPin, Phone } from "lucide-react";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ContactPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;

  const t = await getTranslations("contact");
  const [settings, services, socialLinks, bannerImage] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getSocialLinks(),
    getSiteImage("contact.banner"),
  ]);

  const requestedService =
    typeof query.service === "string" ? query.service : undefined;
  const initialServiceSlug = services.some((s) => s.slug === requestedService)
    ? requestedService
    : undefined;

  const address =
    appLocale === "ar" ? settings.address_ar : settings.address_en;

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        backgroundImage={bannerImage || undefined}
      />
      <section className="section-padding">
        <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal variant="fadeStart" className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold text-charcoal">
              {t("info.title")}
            </h2>
            <ul className="mt-8 space-y-6 text-sm text-charcoal-400">
              {settings.phone ? (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <p className="font-medium text-charcoal">{t("info.phone")}</p>
                    <a
                      href={`tel:${settings.phone.replace(/\s/g, "")}`}
                      className="hover:text-brand"
                      dir="ltr"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </li>
              ) : null}
              {settings.email ? (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <p className="font-medium text-charcoal">{t("info.email")}</p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="hover:text-brand"
                      dir="ltr"
                    >
                      {settings.email}
                    </a>
                  </div>
                </li>
              ) : null}
              {address ? (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <p className="font-medium text-charcoal">{t("info.address")}</p>
                    <p>{address}</p>
                  </div>
                </li>
              ) : null}
              {socialLinks.map((link) => (
                <li key={link.id} className="flex gap-3">
                  <SocialIcon
                    name={link.icon}
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand"
                  />
                  <div>
                    <p className="font-medium text-charcoal">{link.label}</p>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-brand"
                    >
                      {socialHandleFromUrl(link.url, link.label)}
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            <ContactMap
              title={t("map.title")}
              caption={t("map.caption")}
              openMapsLabel={t("map.openMaps")}
            />
          </Reveal>

          <Reveal variant="fadeEnd" className="lg:col-span-7" delay={0.1}>
            <div className="border border-border bg-white p-6 md:p-8">
              <ContactForm
                services={services}
                locale={appLocale}
                initialServiceSlug={initialServiceSlug}
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

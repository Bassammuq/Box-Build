import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, RevealItem } from "@/components/ui/Reveal";
import { ServiceCard } from "@/components/services/ServiceCard";
import { getServices, getSiteImage } from "@/lib/data/queries";
import type { AppLocale } from "@/i18n/routing";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ServicesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;
  const t = await getTranslations("services");
  const [services, bannerImage] = await Promise.all([
    getServices(),
    getSiteImage("services.banner"),
  ]);

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        backgroundImage={bannerImage || undefined}
      />
      <section className="section-padding">
        <div className="container-site">
          <Reveal
            variant="stagger"
            className="grid gap-8 lg:grid-cols-2"
          >
            {services.map((service) => (
              <RevealItem key={service.id}>
                <ServiceCard service={service} locale={appLocale} />
              </RevealItem>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
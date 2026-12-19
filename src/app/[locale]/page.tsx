import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/Hero";
import { AboutPreview } from "@/components/home/AboutPreview";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ClientsStrip } from "@/components/home/ClientsStrip";
import { CTASection } from "@/components/home/CTASection";
import {
  getClients,
  getPageSection,
  getProjects,
  getServices,
  getSiteImage,
  pickLocale,
} from "@/lib/data/queries";
import type { AppLocale } from "@/i18n/routing";

const COMPANY_FOUNDED_YEAR = 2010;
/** Company profile lists six major project types (hospitals, universities, etc.). */
const EXPERTISE_AREAS_COUNT = 6;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("siteName"),
    description: t("siteDescription"),
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;

  const [
    tHome,
    services,
    projects,
    clients,
    heroHeadline,
    heroSub,
    aboutPreview,
    strengths,
    heroImage,
    aboutPreviewImage,
    ctaImage,
  ] = await Promise.all([
    getTranslations("home"),
    getServices(),
    getProjects(),
    getClients(),
    getPageSection("home", "hero_headline"),
    getPageSection("home", "hero_subheadline"),
    getPageSection("home", "about_preview"),
    getPageSection("about", "strengths"),
    getSiteImage("home.hero"),
    getSiteImage("home.about_preview"),
    getSiteImage("home.cta"),
  ]);

  const headline = heroHeadline
    ? pickLocale(heroHeadline, "content", appLocale)
    : tHome("hero.headline");
  const subheadline = heroSub
    ? pickLocale(heroSub, "content", appLocale)
    : tHome("hero.subheadline");
  const aboutBody = aboutPreview
    ? pickLocale(aboutPreview, "content", appLocale)
    : tHome("aboutPreview.body");
  const strengthsBody = strengths
    ? pickLocale(strengths, "content", appLocale)
    : "";

  const stats = {
    years: Math.max(1, new Date().getFullYear() - COMPANY_FOUNDED_YEAR),
    projects: projects.length,
    clients: clients.length,
    expertise: EXPERTISE_AREAS_COUNT,
  };

  return (
    <main>
      <Hero
        headline={headline}
        subheadline={subheadline}
        imageSrc={heroImage || undefined}
      />
      <AboutPreview
        body={aboutBody}
        stats={stats}
        imageSrc={aboutPreviewImage || undefined}
      />
      <ServicesPreview services={services} locale={appLocale} />
      <WhyChooseUs strengthsBody={strengthsBody} />
      <ClientsStrip clients={clients} locale={appLocale} />
      <CTASection imageSrc={ctaImage || undefined} />
    </main>
  );
}

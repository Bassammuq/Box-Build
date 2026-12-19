import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { AboutOverview } from "@/components/about/AboutOverview";
import { VisionMission } from "@/components/about/VisionMission";
import { AboutHistoryTimeline } from "@/components/about/AboutHistoryTimeline";
import { AboutExpertise } from "@/components/about/AboutExpertise";
import { AboutFaq } from "@/components/about/AboutFaq";
import { getPageContent, getSiteImage, pickLocale } from "@/lib/data/queries";
import type { AppLocale } from "@/i18n/routing";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("title"), description: t("subtitle") };
}

const HISTORY_MILESTONE_IDS = [
  "founded",
  "growth",
  "vision",
  "today",
] as const;

const EXPERTISE_IDS = [
  "hospitals",
  "universities",
  "educational",
  "entertainment",
  "sports",
  "financial",
] as const;

const FAQ_IDS = [
  "company",
  "services",
  "sectors",
  "finishing",
  "quality",
  "coverage",
  "quote",
] as const;

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;

  const t = await getTranslations("about");
  const tCommon = await getTranslations("common");
  const [sections, bannerImage, overviewImage] = await Promise.all([
    getPageContent("about"),
    getSiteImage("about.banner"),
    getSiteImage("about.overview"),
  ]);

  function sectionContent(
    key: "overview" | "history" | "vision" | "mission" | "values" | "strengths"
  ) {
    const row = sections.find((s) => s.section_key === key);
    return row ? pickLocale(row, "content", appLocale) : "";
  }

  const milestones = HISTORY_MILESTONE_IDS.map((id) => ({
    id,
    year: t(`history.milestones.${id}.year`),
    title: t(`history.milestones.${id}.title`),
    description: t(`history.milestones.${id}.description`),
  }));

  const expertiseItems = EXPERTISE_IDS.map((id) => ({
    id,
    title: t(`expertise.items.${id}.title`),
    description: t(`expertise.items.${id}.description`),
  }));

  const faqItems = FAQ_IDS.map((id) => ({
    id,
    question: t(`faq.items.${id}.question`),
    answer: t(`faq.items.${id}.answer`),
  }));

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        backgroundImage={bannerImage || undefined}
      />

      <AboutOverview
        title={t("overview.title")}
        body={sectionContent("overview") || t("overview.body")}
        imageSrc={overviewImage || undefined}
      />

      <VisionMission
        visionTitle={t("vision.title")}
        visionBody={sectionContent("vision") || t("vision.body")}
        missionTitle={t("mission.title")}
        missionBody={sectionContent("mission") || t("mission.body")}
      />

      <AboutHistoryTimeline
        title={t("history.title")}
        lead={sectionContent("history") || t("history.body")}
        milestones={milestones}
      />

      <AboutExpertise
        title={t("expertise.title")}
        subtitle={t("expertise.subtitle")}
        items={expertiseItems}
      />

      <AboutFaq
        title={t("faq.title")}
        subtitle={t("faq.subtitle")}
        items={faqItems}
        contactTitle={t("faq.contactTitle")}
        contactBody={t("faq.contactBody")}
        contactLabel={tCommon("contactUs")}
      />
    </>
  );
}

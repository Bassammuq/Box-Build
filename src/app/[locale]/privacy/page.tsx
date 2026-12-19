import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/components/legal/LegalDocument";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.privacy" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("legal");
  const tCommon = await getTranslations("common");
  const sections = t.raw("privacy.sections") as LegalSection[];

  return (
    <>
      <LegalDocument
        idPrefix="privacy"
        title={t("privacy.title")}
        intro={t("privacy.intro")}
        sections={sections}
        updatedLabel={t("updatedLabel")}
        updatedDate={t("updatedDate")}
        onThisPage={t("onThisPage")}
        questionsTitle={t("questionsTitle")}
        questionsBody={t("questionsBody")}
        contactLabel={tCommon("contactUs")}
      />
    </>
  );
}

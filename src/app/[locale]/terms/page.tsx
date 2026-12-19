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
  const t = await getTranslations({ locale, namespace: "legal.terms" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function TermsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("legal");
  const tCommon = await getTranslations("common");
  const sections = t.raw("terms.sections") as LegalSection[];

  return (
    <>
      <LegalDocument
        idPrefix="terms"
        title={t("terms.title")}
        intro={t("terms.intro")}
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

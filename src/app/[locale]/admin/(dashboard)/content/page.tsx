import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { getAllPageContentAdmin } from "@/lib/admin/actions";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminContentPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.content");
  const sections = await getAllPageContentAdmin();
  const ordered = [...sections].sort((a, b) => {
    if (a.page_key !== b.page_key) {
      return a.page_key.localeCompare(b.page_key);
    }
    return a.section_key.localeCompare(b.section_key);
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-charcoal-400">{t("subtitle")}</p>
      </header>
      <ContentEditor sections={ordered} />
    </div>
  );
}
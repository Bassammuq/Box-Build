import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { getCategories } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function NewProjectPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.projects");
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">{t("add")}</h1>
      <ProjectForm categories={categories} />
    </div>
  );
}
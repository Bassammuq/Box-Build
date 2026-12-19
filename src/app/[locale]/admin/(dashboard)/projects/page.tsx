import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectsTable } from "@/components/admin/ProjectsTable";
import { getProjects } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.projects");
  const projects = await getProjects({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-charcoal-400">{t("subtitle")}</p>
      </header>
      <ProjectsTable projects={projects} />
    </div>
  );
}
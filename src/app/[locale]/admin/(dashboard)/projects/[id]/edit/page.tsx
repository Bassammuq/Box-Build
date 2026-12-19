import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { ProjectGalleryManager } from "@/components/admin/ProjectGalleryManager";
import { getCategories, getProjectById, getProjectImages } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string; id: string }> };

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.projects");
  const [project, categories, images] = await Promise.all([
    getProjectById(id),
    getCategories(),
    getProjectImages(id),
  ]);
  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">{t("edit")}</h1>
      <ProjectGalleryManager projectId={project.id} projectSlug={project.slug} images={images} />
      <ProjectForm project={project} categories={categories} />
    </div>
  );
}

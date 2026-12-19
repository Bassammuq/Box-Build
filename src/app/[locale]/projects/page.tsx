import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { ProjectsCatalog } from "@/components/projects/ProjectsCatalog";
import { getCategories, getProjects, getSiteImage } from "@/lib/data/queries";
import type { AppLocale } from "@/i18n/routing";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "projects" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ProjectsPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { category } = await searchParams;
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;

  const t = await getTranslations("projects");
  const [categories, projects, bannerImage] = await Promise.all([
    getCategories(),
    getProjects(),
    getSiteImage("projects.banner"),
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
          <ProjectsCatalog
            categories={categories}
            projects={projects}
            locale={appLocale}
            initialCategory={category}
          />
        </div>
      </section>
    </>
  );
}

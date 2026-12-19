import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectsRevealGrid } from "@/components/projects/ProjectsRevealGrid";
import {
  getProjectBySlug,
  getProjectImages,
  getProjects,
  pickLocale,
} from "@/lib/data/queries";
import { seedProjects } from "@/lib/data/seed";
import { routing, type AppLocale } from "@/i18n/routing";
import { ArrowLeft } from "lucide-react";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    seedProjects
      .filter((p) => p.is_published)
      .map((project) => ({ locale, slug: project.slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: pickLocale(project, "title", locale as AppLocale),
    description:
      pickLocale(project, "description", locale as AppLocale) ?? undefined,
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;

  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const t = await getTranslations("projects");
  const tCommon = await getTranslations("common");

  const title = pickLocale(project, "title", appLocale);
  const description = pickLocale(project, "description", appLocale);
  const scope = pickLocale(project, "scope", appLocale);
  const location = pickLocale(project, "location", appLocale);
  const categoryName = project.category
    ? pickLocale(project.category, "name", appLocale)
    : null;

  const [allProjects, projectImages] = await Promise.all([
    getProjects(),
    getProjectImages(project.id),
  ]);
  // Prefer projects in the same category for "related"
  const others = allProjects.filter((p) => p.slug !== slug);
  const related = [
    ...others.filter((p) => p.category_id && p.category_id === project.category_id),
    ...others.filter((p) => !p.category_id || p.category_id !== project.category_id),
  ].slice(0, 3);

  // Gallery (main image first) when present; otherwise fall back to the cover
  const sources =
    projectImages.length > 0
      ? projectImages.map((img) => img.image_url)
      : project.cover_image_url
        ? [project.cover_image_url]
        : [];
  // Banner background: the project's cover image (falls back to the first gallery image).
  const heroImage = project.cover_image_url ?? sources[0] ?? null;
  const galleryImages = sources.map((src, i) => ({
    src,
    alt: `${title} — ${i + 1}`,
  }));
  // Banner subtitle keeps the project meta (category, location, year).
  const heroSubtitle = [
    categoryName,
    location,
    project.completion_year
      ? `${tCommon("year")}: ${project.completion_year}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <PageHero
        title={title}
        subtitle={heroSubtitle || undefined}
        backgroundImage={heroImage ?? undefined}
      />

      <section className="section-padding">
        <div className="container-site">
          <Link
            href="/projects"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-brand hover:text-brand-600"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("detailBack")}
          </Link>
        </div>
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <Reveal variant="image" className="lg:col-span-7">
            <ProjectGallery images={galleryImages} />
          </Reveal>
          <Reveal variant="fadeEnd" className="lg:col-span-5" delay={0.1}>
            {description ? (
              <p className="text-base leading-relaxed text-charcoal-400">
                {description}
              </p>
            ) : null}
            {scope ? (
              <div className="mt-8 border-t border-border pt-8">
                <h2 className="text-sm font-semibold uppercase tracking-widest text-brand">
                  {t("scopeLabel")}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-400">
                  {scope}
                </p>
              </div>
            ) : null}
            <Link href="/contact" className="btn-primary mt-10 inline-flex">
              {tCommon("contactUs")}
            </Link>
          </Reveal>
        </div>

        {related.length > 0 ? (
          <div className="container-site mt-20 border-t border-border pt-16">
            <h2 className="font-display text-2xl font-semibold text-charcoal">
              {t("related")}
            </h2>
            <ProjectsRevealGrid>
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} locale={appLocale} />
              ))}
            </ProjectsRevealGrid>
          </div>
        ) : null}
      </section>
    </>
  );
}
"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ProjectFilter } from "@/components/projects/ProjectFilter";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectsRevealGrid } from "@/components/projects/ProjectsRevealGrid";
import { Reveal } from "@/components/ui/Reveal";
import type { Project, ProjectCategory } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";

type ProjectsCatalogProps = {
  categories: ProjectCategory[];
  projects: Project[];
  locale: AppLocale;
  initialCategory?: string;
};

function resolveActiveSlug(
  categoryParam: string | undefined,
  categories: ProjectCategory[]
): string {
  if (!categoryParam || categoryParam === "all") return "all";
  const match = categories.find((category) => category.slug === categoryParam);
  return match ? match.slug : "all";
}

export function ProjectsCatalog({
  categories,
  projects,
  locale,
  initialCategory = "all",
}: ProjectsCatalogProps) {
  const t = useTranslations("projects");
  const [activeSlug, setActiveSlug] = useState(() =>
    resolveActiveSlug(initialCategory, categories)
  );

  const filteredProjects = useMemo(() => {
    if (activeSlug === "all") return projects;
    return projects.filter(
      (project) => project.category?.slug === activeSlug
    );
  }, [activeSlug, projects]);

  return (
    <>
      <Reveal variant="fadeUp">
        <ProjectFilter
          categories={categories}
          locale={locale}
          activeSlug={activeSlug}
          onCategoryChange={setActiveSlug}
        />
      </Reveal>

      {filteredProjects.length === 0 ? (
        <Reveal variant="fadeUp">
          <p className="mt-12 text-center text-charcoal-400">{t("empty")}</p>
        </Reveal>
      ) : (
        <ProjectsRevealGrid key={activeSlug}>
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              locale={locale}
            />
          ))}
        </ProjectsRevealGrid>
      )}
    </>
  );
}

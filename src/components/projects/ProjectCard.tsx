"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { pickLocale } from "@/lib/locale";
import type { Project } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ProjectCardProps = {
  project: Project;
  locale: AppLocale;
  featured?: boolean;
  className?: string;
};

export function ProjectCard({
  project,
  locale,
  featured,
  className,
}: ProjectCardProps) {
  const t = useTranslations("common");
  const title = pickLocale(project, "title", locale);
  const location = pickLocale(project, "location", locale);
  const categoryName = project.category
    ? pickLocale(project.category, "name", locale)
    : null;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        "group relative block overflow-hidden bg-charcoal",
        featured ? "min-h-[420px] lg:min-h-[520px]" : "aspect-[4/3]",
        className
      )}
    >
      {project.cover_image_url ? (
        <Image
          src={project.cover_image_url}
          alt={title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 66vw"
              : "(max-width: 768px) 100vw, 33vw"
          }
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        {categoryName ? (
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">
            {categoryName}
          </p>
        ) : null}
        <h3
          className={cn(
            "mt-2 font-display font-semibold text-white",
            featured ? "text-2xl md:text-3xl lg:text-4xl" : "text-lg md:text-xl"
          )}
        >
          {title}
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/70">
          {location ? <span>{location}</span> : null}
          {project.completion_year ? (
            <span>
              {t("year")}: {project.completion_year}
            </span>
          ) : null}
        </div>
        <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-wider text-white/90 opacity-0 transition-opacity group-hover:opacity-100">
          {t("viewProject")}
        </span>
      </div>
    </Link>
  );
}

"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { pickLocale } from "@/lib/locale";
import {
  EASE_OUT,
  REVEAL_DISTANCE,
  REVEAL_DURATION,
  staggerContainer,
  staggerItem,
  viewportOnce,
} from "@/lib/motion";
import type { Project } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type FeaturedProjectsProps = {
  projects: Project[];
  locale: AppLocale;
};

export function FeaturedProjects({ projects, locale }: FeaturedProjectsProps) {
  const t = useTranslations("home.projects");
  const tCommon = useTranslations("common");
  const reduceMotion = useReducedMotion();

  if (projects.length === 0) {
    return null;
  }

  const [lead, ...rest] = projects;

  return (
    <section className="relative overflow-hidden bg-charcoal-900 section-padding">
      <div className="absolute inset-0 bg-grid-soft opacity-[0.07]" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 end-0 h-96 w-96 rounded-full bg-brand/15 blur-3xl"
      />

      <div className="container-site relative">
        <motion.div
          className="mb-12 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between"
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: REVEAL_DURATION, ease: EASE_OUT }}
        >
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="section-rule" />
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">
                {t("subtitle")}
              </p>
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl lg:text-5xl">
              {t("title")}
            </h2>
          </div>
          <Link href="/projects" className="btn-secondary shrink-0 self-start md:mb-1">
            {t("viewAll")}
          </Link>
        </motion.div>

        <motion.div
          className="grid gap-4 lg:grid-cols-12 lg:gap-5"
          variants={staggerContainer}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={viewportOnce}
        >
          <motion.div variants={staggerItem} className="lg:col-span-7">
            <ProjectTile
              project={lead}
              locale={locale}
              featured
              viewLabel={tCommon("viewProject")}
              yearLabel={tCommon("year")}
            />
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {rest.slice(0, 2).map((project) => (
              <motion.div key={project.id} variants={staggerItem}>
                <ProjectTile
                  project={project}
                  locale={locale}
                  className="min-h-[240px] lg:min-h-[250px]"
                  viewLabel={tCommon("viewProject")}
                  yearLabel={tCommon("year")}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {rest.length > 2 ? (
          <motion.div
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-5 lg:grid-cols-3"
            variants={staggerContainer}
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={viewportOnce}
          >
            {rest.slice(2).map((project) => (
              <motion.div key={project.id} variants={staggerItem}>
                <ProjectTile
                  project={project}
                  locale={locale}
                  viewLabel={tCommon("viewProject")}
                  yearLabel={tCommon("year")}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}

function ProjectTile({
  project,
  locale,
  featured,
  className,
  viewLabel,
  yearLabel,
}: {
  project: Project;
  locale: AppLocale;
  featured?: boolean;
  className?: string;
  viewLabel: string;
  yearLabel: string;
}) {
  const title = pickLocale(project, "title", locale);
  const location = pickLocale(project, "location", locale);
  const categoryName = project.category
    ? pickLocale(project.category, "name", locale)
    : null;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        "group relative block overflow-hidden border border-white/10 bg-charcoal",
        featured ? "min-h-[420px] lg:min-h-[520px]" : "aspect-[4/3]",
        className
      )}
    >
      {project.cover_image_url ? (
        <Image
          src={project.cover_image_url}
          alt={title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 58vw"
              : "(max-width: 768px) 100vw, 33vw"
          }
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-transparent" />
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
              {yearLabel}: {project.completion_year}
            </span>
          ) : null}
        </div>
        <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          {viewLabel}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

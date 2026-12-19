"use client";

import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ProjectCategory } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { pickLocale } from "@/lib/locale";

type ProjectFilterProps = {
  categories: ProjectCategory[];
  locale: AppLocale;
  activeSlug: string;
  onCategoryChange?: (slug: string) => void;
};

export function ProjectFilter({
  categories,
  locale,
  activeSlug,
  onCategoryChange,
}: ProjectFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("projects.filters");
  const tProjects = useTranslations("projects");

  function onChange(slug: string) {
    onCategoryChange?.(slug);
    const href =
      slug === "all"
        ? pathname
        : `${pathname}?category=${encodeURIComponent(slug)}`;
    router.replace(href, { scroll: false });
  }

  const options = [
    { slug: "all", label: t("all") },
    ...categories.map((cat) => ({
      slug: cat.slug,
      label:
        t(cat.slug as "construction") || pickLocale(cat, "name", locale),
    })),
  ];

  return (
    <div
      className="flex flex-wrap gap-2"
      role="tablist"
      aria-label={tProjects("categoriesLabel")}
    >
      {options.map((option) => {
        const active = activeSlug === option.slug;
        return (
          <button
            key={option.slug}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.slug)}
            className={cn(
              "rounded-sm border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
              active
                ? "border-brand bg-brand text-white"
                : "border-border bg-white text-charcoal hover:border-brand/40 hover:text-brand"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

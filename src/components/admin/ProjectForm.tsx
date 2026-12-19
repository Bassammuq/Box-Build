"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FormField } from "@/components/admin/FormField";
import { saveProjectAction } from "@/lib/admin/actions";
import type { Project, ProjectCategory } from "@/types/database";

type ProjectFormProps = {
  project?: Project | null;
  categories: ProjectCategory[];
};

export function ProjectForm({ project, categories }: ProjectFormProps) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function submit(formData: FormData) {
    startTransition(async () => {
      const result = await saveProjectAction(formData);
      if (!result.success) {
        setError(t("toast.error"));
        return;
      }
      // New projects continue to the edit screen so the gallery can be filled
      if (!project?.id && result.data?.id) {
        router.push(`/admin/projects/${result.data.id}/edit`);
      } else {
        router.push("/admin/projects");
      }
      router.refresh();
    });
  }

  return (
    <form action={submit} className="admin-card mx-auto max-w-3xl space-y-5">
      {project?.id ? <input type="hidden" name="id" value={project.id} /> : null}
      <FormField label={t("form.slug")} name="slug" defaultValue={project?.slug} />
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          label={t("form.titleEn")}
          name="title_en"
          defaultValue={project?.title_en}
          required
        />
        <FormField
          label={t("form.titleAr")}
          name="title_ar"
          defaultValue={project?.title_ar}
          dir="rtl"
          required
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          as="textarea"
          label={t("form.descriptionEn")}
          name="description_en"
          defaultValue={project?.description_en ?? ""}
        />
        <FormField
          as="textarea"
          label={t("form.descriptionAr")}
          name="description_ar"
          defaultValue={project?.description_ar ?? ""}
          dir="rtl"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          as="textarea"
          label={t("form.scopeEn")}
          name="scope_en"
          defaultValue={project?.scope_en ?? ""}
        />
        <FormField
          as="textarea"
          label={t("form.scopeAr")}
          name="scope_ar"
          defaultValue={project?.scope_ar ?? ""}
          dir="rtl"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          label={t("form.locationEn")}
          name="location_en"
          defaultValue={project?.location_en ?? ""}
        />
        <FormField
          label={t("form.locationAr")}
          name="location_ar"
          defaultValue={project?.location_ar ?? ""}
          dir="rtl"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          label={t("form.year")}
          name="completion_year"
          type="number"
          defaultValue={project?.completion_year ?? ""}
        />
        <FormField
          label={t("form.sortOrder")}
          name="sort_order"
          type="number"
          defaultValue={project?.sort_order ?? 0}
        />
        <FormField as="custom" label={t("form.category")} name="category_id">
          <select
            name="category_id"
            defaultValue={project?.category_id ?? ""}
            className="input-field"
          >
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {locale === "ar" ? c.name_ar : c.name_en}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      {!project?.id ? (
        <p className="rounded-md bg-surface px-4 py-3 text-sm text-charcoal-400">
          {t("gallery.afterCreate")}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={project?.is_featured}
            className="h-4 w-4 accent-brand"
          />
          {t("actions.featured")}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={project?.is_published ?? true}
            className="h-4 w-4 accent-brand"
          />
          {t("actions.publish")}
        </label>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <div className="flex gap-3">
        <button type="submit" className="btn-primary !py-2" disabled={pending}>
          {pending ? t("actions.save") + "…" : t("actions.save")}
        </button>
        <button
          type="button"
          className="btn-outline !py-2"
          onClick={() => router.back()}
        >
          {t("actions.cancel")}
        </button>
      </div>
    </form>
  );
}
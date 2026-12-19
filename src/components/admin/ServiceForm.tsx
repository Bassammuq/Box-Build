"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FormField } from "@/components/admin/FormField";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { saveServiceAction } from "@/lib/admin/actions";
import type { Service } from "@/types/database";

export function ServiceForm({ service }: { service?: Service | null }) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    startTransition(async () => {
      const result = await saveServiceAction(formData);
      if (result.success) {
        router.push("/admin/services");
        router.refresh();
      }
    });
  }

  return (
    <form action={submit} className="admin-card mx-auto max-w-3xl space-y-5">
      {service?.id ? <input type="hidden" name="id" value={service.id} /> : null}
      <FormField label={t("form.slug")} name="slug" defaultValue={service?.slug} />
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label={t("form.titleEn")} name="title_en" defaultValue={service?.title_en} required />
        <FormField label={t("form.titleAr")} name="title_ar" defaultValue={service?.title_ar} dir="rtl" required />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField as="textarea" label={t("form.shortEn")} name="short_description_en" defaultValue={service?.short_description_en ?? ""} />
        <FormField as="textarea" label={t("form.shortAr")} name="short_description_ar" defaultValue={service?.short_description_ar ?? ""} dir="rtl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField as="textarea" label={t("form.descriptionEn")} name="description_en" defaultValue={service?.description_en ?? ""} />
        <FormField as="textarea" label={t("form.descriptionAr")} name="description_ar" defaultValue={service?.description_ar ?? ""} dir="rtl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField as="textarea" label={t("form.scopeEn")} name="scope_en" defaultValue={service?.scope_en ?? ""} />
        <FormField as="textarea" label={t("form.scopeAr")} name="scope_ar" defaultValue={service?.scope_ar ?? ""} dir="rtl" />
      </div>
      <FormField label={t("form.sortOrder")} name="sort_order" type="number" defaultValue={service?.sort_order ?? 0} />
      <ImageUpload name="image_url" label={t("form.image")} defaultUrl={service?.image_url} folder="services" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_published" defaultChecked={service?.is_published ?? true} className="h-4 w-4 accent-brand" />
        {t("actions.publish")}
      </label>
      <button type="submit" className="btn-primary !py-2" disabled={pending}>
        {t("actions.save")}
      </button>
    </form>
  );
}
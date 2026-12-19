"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FormField } from "@/components/admin/FormField";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { saveClientAction } from "@/lib/admin/actions";
import type { Client } from "@/types/database";

export function ClientForm({ client }: { client?: Client | null }) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    startTransition(async () => {
      const result = await saveClientAction(formData);
      if (result.success) {
        router.push("/admin/clients");
        router.refresh();
      }
    });
  }

  return (
    <form action={submit} className="admin-card mx-auto max-w-2xl space-y-5">
      {client?.id ? <input type="hidden" name="id" value={client.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label={t("form.titleEn")} name="name_en" defaultValue={client?.name_en} required />
        <FormField label={t("form.titleAr")} name="name_ar" defaultValue={client?.name_ar ?? ""} dir="rtl" />
      </div>
      <ImageUpload name="logo_url" label={t("form.logo")} defaultUrl={client?.logo_url} folder="clients" />
      <FormField label={t("form.website")} name="website" type="url" defaultValue={client?.website ?? ""} />
      <FormField label={t("form.sortOrder")} name="sort_order" type="number" defaultValue={client?.sort_order ?? 0} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_published" defaultChecked={client?.is_published ?? true} className="h-4 w-4 accent-brand" />
        {t("actions.publish")}
      </label>
      <button type="submit" className="btn-primary !py-2" disabled={pending}>
        {t("actions.save")}
      </button>
    </form>
  );
}
"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FormField } from "@/components/admin/FormField";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import { saveSiteSettingsAction } from "@/lib/admin/actions";
import type { SiteSettings, SocialLink } from "@/types/database";

export function SettingsForm({
  settings,
  socialLinks,
}: {
  settings: SiteSettings;
  socialLinks: SocialLink[];
}) {
  const t = useTranslations("admin.settings");
  const ta = useTranslations("admin.actions");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    startTransition(async () => {
      await saveSiteSettingsAction(formData);
      router.refresh();
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form action={submit} className="admin-card space-y-6">
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              label={t("companyEn")}
              name="company_name_en"
              defaultValue={settings.company_name_en}
              required
            />
            <FormField
              label={t("companyAr")}
              name="company_name_ar"
              defaultValue={settings.company_name_ar}
              dir="rtl"
              required
            />
          </div>
          <FormField
            label={t("phone")}
            name="phone"
            defaultValue={settings.phone ?? ""}
          />
          <FormField
            label={t("email")}
            name="email"
            type="email"
            defaultValue={settings.email ?? ""}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              label={t("addressEn")}
              name="address_en"
              defaultValue={settings.address_en ?? ""}
            />
            <FormField
              label={t("addressAr")}
              name="address_ar"
              defaultValue={settings.address_ar ?? ""}
              dir="rtl"
            />
          </div>
          <FormField
            label={t("website")}
            name="website"
            type="url"
            defaultValue={settings.website ?? ""}
          />
        </div>

        <button type="submit" className="btn-primary !py-2" disabled={pending}>
          {ta("save")}
        </button>
      </form>

      <SocialLinksManager links={socialLinks} />
    </div>
  );
}

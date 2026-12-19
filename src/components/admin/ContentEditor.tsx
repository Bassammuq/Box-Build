"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { savePageContentAction } from "@/lib/admin/actions";
import type { PageContent } from "@/types/database";

type ContentEditorProps = {
  sections: PageContent[];
};

export function ContentEditor({ sections }: ContentEditorProps) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (sections.length === 0) {
    return <p className="text-sm text-charcoal-400">{t("content.empty")}</p>;
  }

  function saveSection(formData: FormData) {
    startTransition(async () => {
      await savePageContentAction(formData);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <form
          key={section.id}
          action={saveSection}
          className="admin-card space-y-4"
        >
          <input type="hidden" name="page_key" value={section.page_key} />
          <input type="hidden" name="section_key" value={section.section_key} />
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            {section.page_key} / {section.section_key}
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label-field">{t("content.english")}</label>
              <textarea
                name="content_en"
                defaultValue={section.content_en ?? ""}
                className="input-field min-h-[120px]"
              />
            </div>
            <div>
              <label className="label-field">{t("content.arabic")}</label>
              <textarea
                name="content_ar"
                defaultValue={section.content_ar ?? ""}
                dir="rtl"
                className="input-field min-h-[120px] font-arabic"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary !py-2 !text-xs" disabled={pending}>
            {t("actions.save")}
          </button>
        </form>
      ))}
    </div>
  );
}
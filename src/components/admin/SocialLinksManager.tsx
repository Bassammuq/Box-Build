"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { saveSocialLinksAction } from "@/lib/admin/actions";
import type { SocialIconKey, SocialLink } from "@/types/database";

type DraftLink = {
  id: string;
  label: string;
  url: string;
  icon: SocialIconKey;
  is_published: boolean;
};

const ICON_OPTIONS: SocialIconKey[] = [
  "instagram",
  "linkedin",
  "facebook",
  "x",
  "youtube",
  "website",
  "link",
];

type SocialLinksManagerProps = {
  links: SocialLink[];
};

function toDraft(links: SocialLink[]): DraftLink[] {
  return links.map((link) => ({
    id: link.id,
    label: link.label,
    url: link.url,
    icon: link.icon,
    is_published: link.is_published,
  }));
}

export function SocialLinksManager({ links }: SocialLinksManagerProps) {
  const t = useTranslations("admin.socialLinks");
  const ta = useTranslations("admin.actions");
  const router = useRouter();
  const [drafts, setDrafts] = useState<DraftLink[]>(() => toDraft(links));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function updateRow(id: string, patch: Partial<DraftLink>) {
    setDrafts((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  }

  function addRow() {
    setDrafts((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        label: "",
        url: "",
        icon: "link",
        is_published: true,
      },
    ]);
  }

  function removeRow(id: string) {
    setDrafts((prev) => prev.filter((row) => row.id !== id));
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await saveSocialLinksAction(drafts);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="admin-card space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-charcoal">
            {t("heading")}
          </h2>
          <p className="mt-1 text-xs text-charcoal-400">{t("hint")}</p>
        </div>
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal hover:border-brand hover:text-brand"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          {t("add")}
        </button>
      </div>

      {drafts.length === 0 ? (
        <p className="text-sm text-charcoal-400">{t("empty")}</p>
      ) : (
        <ul className="space-y-4">
          {drafts.map((row) => (
            <li
              key={row.id}
              className="grid gap-3 rounded-sm border border-border p-4 md:grid-cols-[1fr_1.4fr_10rem_auto] md:items-end"
            >
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                {t("label")}
                <input
                  className="input-field mt-1.5"
                  value={row.label}
                  onChange={(e) => updateRow(row.id, { label: e.target.value })}
                  placeholder={t("labelPlaceholder")}
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                {t("url")}
                <input
                  className="input-field mt-1.5"
                  type="url"
                  value={row.url}
                  onChange={(e) => updateRow(row.id, { url: e.target.value })}
                  placeholder="https://"
                  dir="ltr"
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                {t("icon")}
                <select
                  className="input-field mt-1.5"
                  value={row.icon}
                  onChange={(e) =>
                    updateRow(row.id, {
                      icon: e.target.value as SocialIconKey,
                    })
                  }
                >
                  {ICON_OPTIONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {t(`icons.${icon}` as "icons.link")}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center gap-3 pb-1">
                <label className="flex items-center gap-2 text-xs text-charcoal">
                  <input
                    type="checkbox"
                    checked={row.is_published}
                    onChange={(e) =>
                      updateRow(row.id, { is_published: e.target.checked })
                    }
                  />
                  {t("published")}
                </label>
                <button
                  type="button"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => removeRow(row.id)}
                  aria-label={ta("delete")}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="button"
        className="btn-primary !py-2"
        disabled={pending}
        onClick={save}
      >
        {pending ? "…" : ta("save")}
      </button>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteServiceAction, toggleServicePublishedAction } from "@/lib/admin/actions";
import type { Service } from "@/types/database";

export function ServicesTable({ services }: { services: Service[] }) {
  const t = useTranslations("admin");
  const tc = useTranslations("common");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return services.filter(
      (s) =>
        !q ||
        s.title_en.toLowerCase().includes(q) ||
        s.title_ar.includes(q) ||
        s.slug.includes(q)
    );
  }, [services, query]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <input
          className="input-field max-w-md"
          placeholder={t("services.searchPlaceholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Link href="/admin/services/new" className="btn-primary !py-2 !text-xs">
          {t("services.add")}
        </Link>
      </div>
      <DataTable
        data={filtered}
        rowKey={(s) => s.id}
        emptyMessage={t("services.empty")}
        columns={[
          {
            key: "title",
            header: t("form.titleEn"),
            render: (s) => (
              <div>
                <p className="font-medium">{s.title_en}</p>
                <p className="text-xs text-charcoal-400" dir="rtl">
                  {s.title_ar}
                </p>
              </div>
            ),
          },
          {
            key: "order",
            header: t("form.sortOrder"),
            render: (s) => s.sort_order,
          },
          {
            key: "status",
            header: t("projects.columns.status"),
            render: (s) => (
              <button
                type="button"
                className="text-xs font-semibold"
                onClick={async () => {
                  await toggleServicePublishedAction(s.id, !s.is_published);
                  router.refresh();
                }}
              >
                {s.is_published ? tc("published") : tc("draft")}
              </button>
            ),
          },
          {
            key: "actions",
            header: t("actions.actions"),
            render: (s) => (
              <div className="flex gap-2">
                <Link href={`/admin/services/${s.id}/edit`} className="text-xs font-semibold text-brand">
                  {t("actions.edit")}
                </Link>
                <button type="button" className="text-xs text-red-600" onClick={() => setDeleteId(s.id)}>
                  {t("actions.delete")}
                </button>
              </div>
            ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(deleteId)}
        title={t("actions.confirmDelete")}
        body={t("actions.confirmDeleteBody")}
        confirmLabel={t("actions.confirm")}
        cancelLabel={t("actions.cancel")}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) {
            await deleteServiceAction(deleteId);
            setDeleteId(null);
            router.refresh();
          }
        }}
      />
    </>
  );
}
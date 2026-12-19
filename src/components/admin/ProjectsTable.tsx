"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  deleteProjectAction,
  toggleProjectFeaturedAction,
  toggleProjectPublishedAction,
} from "@/lib/admin/actions";
import type { Project } from "@/types/database";
import { useRouter } from "@/i18n/navigation";

type ProjectsTableProps = {
  projects: Project[];
};

export function ProjectsTable({ projects }: ProjectsTableProps) {
  const t = useTranslations("admin");
  const tc = useTranslations("common");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) {
      return projects;
    }
    return projects.filter(
      (p) =>
        p.title_en.toLowerCase().includes(q) ||
        p.title_ar.includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [projects, query]);

  async function refresh() {
    router.refresh();
  }

  return (
  <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          className="input-field max-w-md"
          placeholder={t("projects.searchPlaceholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Link href="/admin/projects/new" className="btn-primary !py-2 !text-xs">
          {t("projects.add")}
        </Link>
      </div>

      <DataTable
        data={filtered}
        rowKey={(p) => p.id}
        emptyMessage={t("projects.empty")}
        columns={[
          {
            key: "title",
            header: t("projects.columns.title"),
            render: (p) => (
              <div>
                <p className="font-medium">{p.title_en}</p>
                <p className="text-xs text-charcoal-400" dir="rtl">
                  {p.title_ar}
                </p>
              </div>
            ),
          },
          {
            key: "category",
            header: t("projects.columns.category"),
            render: (p) => p.category?.name_en ?? "—",
          },
          {
            key: "year",
            header: t("projects.columns.year"),
            render: (p) => p.completion_year ?? "—",
          },
          {
            key: "featured",
            header: t("projects.columns.featured"),
            render: (p) => (
              <button
                type="button"
                className="text-xs font-semibold text-brand"
                onClick={async () => {
                  await toggleProjectFeaturedAction(p.id, !p.is_featured);
                  await refresh();
                }}
              >
                {p.is_featured ? tc("yes") : tc("no")}
              </button>
            ),
          },
          {
            key: "status",
            header: t("projects.columns.status"),
            render: (p) => (
              <button
                type="button"
                className="text-xs font-semibold"
                onClick={async () => {
                  await toggleProjectPublishedAction(p.id, !p.is_published);
                  await refresh();
                }}
              >
                {p.is_published ? tc("published") : tc("draft")}
              </button>
            ),
          },
          {
            key: "actions",
            header: t("projects.columns.actions"),
            render: (p) => (
              <div className="flex gap-2">
                <Link href={`/admin/projects/${p.id}/edit`} className="text-xs font-semibold text-brand">
                  {t("actions.edit")}
                </Link>
                <button
                  type="button"
                  className="text-xs font-semibold text-red-600"
                  onClick={() => setDeleteId(p.id)}
                >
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
        loading={busy}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) {
            return;
          }
          setBusy(true);
          await deleteProjectAction(deleteId);
          setBusy(false);
          setDeleteId(null);
          await refresh();
        }}
      />
    </>
  );
}
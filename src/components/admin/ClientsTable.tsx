"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteClientAction } from "@/lib/admin/actions";
import type { Client } from "@/types/database";

export function ClientsTable({ clients }: { clients: Client[] }) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return clients.filter((c) => !q || c.name_en.toLowerCase().includes(q));
  }, [clients, query]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <input
          className="input-field max-w-md"
          placeholder={t("clients.searchPlaceholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Link href="/admin/clients/new" className="btn-primary !py-2 !text-xs">
          {t("clients.add")}
        </Link>
      </div>
      <DataTable
        data={filtered}
        rowKey={(c) => c.id}
        emptyMessage={t("clients.empty")}
        columns={[
          {
            key: "logo",
            header: "Logo",
            render: (c) =>
              c.logo_url ? (
                <div className="relative h-10 w-16">
                  <Image src={c.logo_url} alt="" fill className="object-contain" />
                </div>
              ) : (
                "—"
              ),
          },
          {
            key: "name",
            header: t("form.titleEn"),
            render: (c) => c.name_en,
          },
          {
            key: "order",
            header: t("form.sortOrder"),
            render: (c) => c.sort_order,
          },
          {
            key: "actions",
            header: t("actions.actions"),
            render: (c) => (
              <div className="flex gap-2">
                <Link href={`/admin/clients/${c.id}/edit`} className="text-xs font-semibold text-brand">
                  {t("actions.edit")}
                </Link>
                <button type="button" className="text-xs text-red-600" onClick={() => setDeleteId(c.id)}>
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
            await deleteClientAction(deleteId);
            setDeleteId(null);
            router.refresh();
          }
        }}
      />
    </>
  );
}
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import {
  deleteMessageAction,
  setMessageReadAction,
} from "@/lib/admin/actions";
import type { ContactMessage } from "@/types/database";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { cn } from "@/lib/utils";

export function MessagesInbox({ messages }: { messages: ContactMessage[] }) {
  const t = useTranslations("admin");
  const formatter = useFormatter();
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  // Always read the selected message from fresh server data so read state stays in sync
  const selected = messages.find((m) => m.id === selectedId) ?? null;

  if (messages.length === 0) {
    return <p className="text-sm text-charcoal-400">{t("messages.empty")}</p>;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ul className="admin-card divide-y divide-border !p-0">
        {messages.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              className={cn(
                "flex w-full flex-col gap-1 px-4 py-3 text-start text-sm transition hover:bg-surface",
                selected?.id === m.id && "bg-brand-50",
                !m.is_read && "border-s-4 border-brand"
              )}
              onClick={async () => {
                setSelectedId(m.id);
                if (!m.is_read) {
                  await setMessageReadAction(m.id, true);
                  router.refresh();
                }
              }}
            >
              <span className="font-medium">{m.full_name}</span>
              <span className="text-xs text-charcoal-400">{m.email}</span>
              <span className="text-xs text-charcoal-400">
                {formatter.dateTime(new Date(m.created_at), {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <aside className="admin-card min-h-[280px]">
        {selected ? (
          <div>
            <h2 className="font-semibold">{t("messages.details")}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="text-charcoal-400">{t("messages.from")}</dt>
                <dd>{selected.full_name}</dd>
              </div>
              <div>
                <dt className="text-charcoal-400">{t("messages.email")}</dt>
                <dd>{selected.email}</dd>
              </div>
              {selected.phone ? (
                <div>
                  <dt className="text-charcoal-400">{t("messages.phone")}</dt>
                  <dd>{selected.phone}</dd>
                </div>
              ) : null}
              {selected.service_required ? (
                <div>
                  <dt className="text-charcoal-400">{t("messages.service")}</dt>
                  <dd>{selected.service_required}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-charcoal-400">{t("messages.received")}</dt>
                <dd>
                  {formatter.dateTime(new Date(selected.created_at), {
                    dateStyle: "full",
                    timeStyle: "short",
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-charcoal-400">{t("messages.message")}</dt>
                <dd className="whitespace-pre-wrap">{selected.project_details}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-outline !py-2 !text-xs"
                onClick={async () => {
                  await setMessageReadAction(selected.id, !selected.is_read);
                  router.refresh();
                }}
              >
                {selected.is_read ? t("messages.markUnread") : t("messages.markRead")}
              </button>
              <button
                type="button"
                className="text-xs font-semibold text-red-600"
                onClick={() => setDeleteId(selected.id)}
              >
                {t("actions.delete")}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-charcoal-400">{t("messages.select")}</p>
        )}
      </aside>
      <ConfirmDialog
        open={Boolean(deleteId)}
        title={t("actions.confirmDelete")}
        body={t("actions.confirmDeleteBody")}
        confirmLabel={t("actions.confirm")}
        cancelLabel={t("actions.cancel")}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) {
            await deleteMessageAction(deleteId);
            setDeleteId(null);
            setSelectedId(null);
            router.refresh();
          }
        }}
      />
    </div>
  );
}
"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { deleteMediaAction } from "@/lib/admin/actions";
import { normalizeMediaUrl } from "@/lib/media-url";
import type { MediaItem } from "@/types/database";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

const ACCEPT =
  "image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp";

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const t = useTranslations("admin");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const filtered = items.filter(
    (m) =>
      !query ||
      m.file_name.toLowerCase().includes(query.toLowerCase()) ||
      m.folder.includes(query)
  );

  async function onUpload(file: File) {
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "media");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        success?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.success || !json.url) {
        throw new Error(json.error ?? "Upload failed");
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          className="input-field max-w-md"
          placeholder={t("media.searchPlaceholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                void onUpload(f);
              }
              e.target.value = "";
            }}
          />
          <button
            type="button"
            className="btn-primary !py-2 !text-xs"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? "…" : t("media.upload")}
          </button>
        </div>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-charcoal-400">
          {t("media.empty")}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const src = normalizeMediaUrl(item.file_url);
            return (
              <article key={item.id} className="admin-card overflow-hidden !p-0">
                <div className="relative aspect-video bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element -- media API / legacy upload URLs */}
                  <img
                    src={src}
                    alt={item.file_name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-3">
                  <p className="truncate text-xs font-medium">{item.file_name}</p>
                  <p className="text-[10px] uppercase text-charcoal-400">
                    {item.folder}
                  </p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-red-600"
                    onClick={() => setDeleteId(item.id)}
                  >
                    {t("actions.delete")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title={t("actions.confirmDelete")}
        body={t("actions.confirmDeleteBody")}
        confirmLabel={t("actions.confirm")}
        cancelLabel={t("actions.cancel")}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) {
            await deleteMediaAction(deleteId);
            setDeleteId(null);
            router.refresh();
          }
        }}
      />
    </div>
  );
}

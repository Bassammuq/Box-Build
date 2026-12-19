"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Star, Trash2, Upload } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import {
  addProjectImagesAction,
  deleteProjectImageAction,
  setProjectCoverImageAction,
} from "@/lib/admin/actions";
import { normalizeMediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import type { ProjectImage } from "@/types/database";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT_ATTR =
  "image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const ACCEPT_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

type Props = {
  projectId: string;
  projectSlug: string;
  images: ProjectImage[];
};

export function ProjectGalleryManager({ projectId, projectSlug, images }: Props) {
  const t = useTranslations("admin.gallery");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const invalid = files.find((f) => {
      const typeOk =
        ACCEPT_TYPES.has((f.type || "").toLowerCase()) ||
        /\.(jpe?g|png|webp)$/i.test(f.name);
      return !typeOk || f.size > MAX_BYTES;
    });
    if (invalid) {
      setError(t("invalidFile", { name: invalid.name }));
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        const body = new FormData();
        body.append("file", file);
        body.append("folder", `projects-${projectSlug}`);
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const json = (await res.json()) as {
          success?: boolean;
          url?: string;
          error?: string;
        };
        if (!res.ok || !json.success || !json.url) {
          throw new Error(json.error ?? "upload failed");
        }
        urls.push(normalizeMediaUrl(json.url));
      }
      const result = await addProjectImagesAction(projectId, urls);
      if (!result.success) throw new Error(result.error);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("uploadFailed"));
    } finally {
      setUploading(false);
    }
  }

  function run(action: () => Promise<{ success: boolean; error?: string }>) {
    startTransition(async () => {
      const result = await action();
      if (!result.success) {
        setError(result.error ?? t("uploadFailed"));
        return;
      }
      setError(null);
      router.refresh();
    });
  }

  const busy = uploading || pending;

  return (
    <section className="admin-card mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">{t("title")}</h2>
          <p className="text-sm text-charcoal-400">{t("hint")}</p>
        </div>
        <label
          className={cn(
            "btn-primary !py-2 cursor-pointer",
            busy && "pointer-events-none opacity-60"
          )}
        >
          <Upload className="h-4 w-4" />
          {uploading ? t("uploading") : t("upload")}
          <input
            type="file"
            accept={ACCEPT_ATTR}
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {images.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-charcoal-400">
          {t("empty")}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image) => (
            <li
              key={image.id}
              className={cn(
                "group relative aspect-[4/3] overflow-hidden rounded-md border bg-surface",
                image.is_cover ? "border-brand ring-2 ring-brand/40" : "border-border"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- media API URLs */}
              <img
                src={normalizeMediaUrl(image.image_url)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              {image.is_cover ? (
                <span className="absolute start-2 top-2 rounded-sm bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  {t("main")}
                </span>
              ) : null}
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-charcoal/80 to-transparent p-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                {!image.is_cover ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(() => setProjectCoverImageAction(projectId, image.id))}
                    className="inline-flex items-center gap-1 rounded-sm bg-white/95 px-2 py-1 text-xs font-semibold text-charcoal hover:text-brand"
                  >
                    <Star className="h-3.5 w-3.5" />
                    {t("setMain")}
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={busy}
                  aria-label={t("delete")}
                  onClick={() => {
                    if (window.confirm(t("confirmDelete"))) {
                      run(() => deleteProjectImageAction(projectId, image.id));
                    }
                  }}
                  className="inline-flex items-center rounded-sm bg-white/95 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

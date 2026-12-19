"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { updateSiteImageAction } from "@/lib/admin/actions";
import { normalizeMediaUrl } from "@/lib/media-url";
import type { SiteImage } from "@/types/database";
import { cn } from "@/lib/utils";

type SiteImagesBoardProps = {
  images: SiteImage[];
};

const PAGE_ORDER = [
  "global",
  "home",
  "about",
  "services",
  "projects",
  "clients",
  "contact",
] as const;

const ACCEPT =
  "image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp";

export function SiteImagesBoard({ images }: SiteImagesBoardProps) {
  const t = useTranslations("admin.siteImages");
  const router = useRouter();
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>(
    {}
  );
  const [pending, startTransition] = useTransition();
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const blobRefs = useRef<Record<string, string>>({});

  useEffect(() => {
    const blobs = blobRefs.current;
    return () => {
      Object.values(blobs).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const grouped = PAGE_ORDER.map((page) => ({
    page,
    items: images.filter((img) => img.page_key === page),
  })).filter((group) => group.items.length > 0);

  function revokeLocal(key: string) {
    const existing = blobRefs.current[key];
    if (existing) {
      URL.revokeObjectURL(existing);
      delete blobRefs.current[key];
    }
    setLocalPreviews((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function replaceImage(key: string, file: File) {
    setError(null);
    setPendingKey(key);

    revokeLocal(key);
    const localPreview = URL.createObjectURL(file);
    blobRefs.current[key] = localPreview;
    setLocalPreviews((prev) => ({ ...prev, [key]: localPreview }));

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "site-images");
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const json = (await res.json()) as {
        success?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.success || !json.url) {
        throw new Error(json.error ?? t("uploadFailed"));
      }
      const permanentUrl = normalizeMediaUrl(json.url);
      const result = await updateSiteImageAction(key, permanentUrl);
      if (!result.success) throw new Error(result.error);
      revokeLocal(key);
      startTransition(() => router.refresh());
    } catch (e) {
      revokeLocal(key);
      setError(e instanceof Error ? e.message : t("uploadFailed"));
    } finally {
      setPendingKey(null);
    }
  }

  function clearImage(key: string) {
    setError(null);
    setPendingKey(key);
    revokeLocal(key);
    startTransition(async () => {
      const result = await updateSiteImageAction(key, null);
      if (!result.success) {
        setError(result.error);
      }
      setPendingKey(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <p className="text-sm text-charcoal-400">{t("hint")}</p>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {grouped.map(({ page, items }) => (
        <section key={page} className="space-y-4">
          <h2 className="font-display text-lg font-semibold capitalize text-charcoal">
            {t(`pages.${page}` as "pages.home")}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => {
              const stored = normalizeMediaUrl(
                item.image_url || item.fallback_url || ""
              );
              const preview = localPreviews[item.key] || stored;
              const busy = pendingKey === item.key || pending;
              const hasCustom =
                Boolean(item.image_url) &&
                item.image_url !== item.fallback_url;
              return (
                <article
                  key={item.key}
                  className="admin-card overflow-hidden !p-0"
                >
                  <div className="relative aspect-[16/10] bg-surface">
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element -- local blob + media API previews
                      <img
                        src={preview}
                        alt={item.alt_en || item.label_en}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-charcoal-400">
                        {t("emptySlot")}
                      </div>
                    )}
                    {pendingKey === item.key ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-xs font-semibold text-brand">
                        …
                      </div>
                    ) : null}
                  </div>
                  <div className="space-y-3 p-4">
                    <div>
                      <p className="text-sm font-semibold text-charcoal">
                        {item.label_en}
                      </p>
                      <p className="mt-1 text-xs text-charcoal-400" dir="rtl">
                        {item.label_ar}
                      </p>
                      <p className="mt-2 text-[10px] uppercase tracking-wider text-charcoal-400">
                        {item.page_key} / {item.section_key}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={(el) => {
                          inputRefs.current[item.key] = el;
                        }}
                        type="file"
                        accept={ACCEPT}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void replaceImage(item.key, file);
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        className="btn-primary !py-1.5 !text-xs"
                        disabled={busy}
                        onClick={() => inputRefs.current[item.key]?.click()}
                      >
                        {busy && pendingKey === item.key ? "…" : t("replace")}
                      </button>
                      <button
                        type="button"
                        className={cn(
                          "rounded-sm border border-border px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-brand/40",
                          !hasCustom && "opacity-50"
                        )}
                        disabled={busy || !hasCustom}
                        onClick={() => clearImage(item.key)}
                      >
                        {t("clear")}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <section className="admin-card space-y-3">
        <h2 className="font-display text-lg font-semibold text-charcoal">
          {t("entityHeading")}
        </h2>
        <p className="text-sm text-charcoal-400">{t("entityHint")}</p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/projects"
            className="rounded-sm border border-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal hover:border-brand hover:text-brand"
          >
            {t("manageProjects")}
          </Link>
          <Link
            href="/admin/services"
            className="rounded-sm border border-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal hover:border-brand hover:text-brand"
          >
            {t("manageServices")}
          </Link>
          <Link
            href="/admin/clients"
            className="rounded-sm border border-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal hover:border-brand hover:text-brand"
          >
            {t("manageClients")}
          </Link>
        </div>
      </section>
    </div>
  );
}

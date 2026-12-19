"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { normalizeMediaUrl } from "@/lib/media-url";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT_ATTR = "image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

type ImageUploadProps = {
  name?: string;
  label?: string;
  defaultUrl?: string | null;
  folder?: string;
  onUploaded?: (url: string) => void;
  className?: string;
};

function isAllowedFile(file: File): boolean {
  const type = (file.type || "").toLowerCase();
  if (
    type === "image/jpeg" ||
    type === "image/jpg" ||
    type === "image/png" ||
    type === "image/webp"
  ) {
    return true;
  }
  const ext = file.name.includes(".")
    ? `.${file.name.split(".").pop()!.toLowerCase()}`
    : "";
  return ALLOWED_EXT.has(ext);
}

export function ImageUpload({
  name = "image_url",
  label,
  defaultUrl,
  folder = "general",
  onUploaded,
  className,
}: ImageUploadProps) {
  const initial = normalizeMediaUrl(defaultUrl ?? "");
  const [url, setUrl] = useState(initial);
  const [preview, setPreview] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const blobUrlRef = useRef<string | null>(null);

  const clearBlobPreview = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    const next = normalizeMediaUrl(defaultUrl ?? "");
    setUrl(next);
    setPreview((prev) => {
      if (blobUrlRef.current && prev === blobUrlRef.current) return prev;
      return next;
    });
  }, [defaultUrl]);

  useEffect(() => () => clearBlobPreview(), [clearBlobPreview]);

  const upload = useCallback(
    async (file: File) => {
      if (!isAllowedFile(file)) {
        setError("Only JPG, JPEG, PNG, or WEBP images are allowed.");
        return;
      }
      if (file.size > MAX_BYTES) {
        setError("Image must be 5 MB or smaller.");
        return;
      }

      clearBlobPreview();
      const localPreview = URL.createObjectURL(file);
      blobUrlRef.current = localPreview;
      setPreview(localPreview);
      setError(null);
      setUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const json = (await res.json()) as {
          success?: boolean;
          url?: string;
          error?: string;
        };
        if (!res.ok || !json.success || !json.url) {
          clearBlobPreview();
          setPreview(url);
          setError(json.error ?? "Upload failed. Please try again.");
          return;
        }
        const permanentUrl = normalizeMediaUrl(json.url);
        clearBlobPreview();
        setUrl(permanentUrl);
        setPreview(permanentUrl);
        onUploaded?.(permanentUrl);
      } catch {
        clearBlobPreview();
        setPreview(url);
        setError("Network error during upload. Check your connection and retry.");
      } finally {
        setUploading(false);
      }
    },
    [clearBlobPreview, folder, onUploaded, url]
  );

  return (
    <div className={cn("space-y-2", className)}>
      {label ? <span className="label-field">{label}</span> : null}
      <input type="hidden" name={name} value={url} readOnly />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative flex h-32 w-full max-w-[200px] items-center justify-center overflow-hidden rounded-md border border-border bg-surface">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob + local API media previews
            <img
              src={preview}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="px-3 text-center text-xs text-charcoal-400">
              No image selected
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input
            type="file"
            accept={ACCEPT_ATTR}
            disabled={uploading}
            className="text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-brand file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase file:text-white"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void upload(file);
              }
              e.target.value = "";
            }}
          />
          <input
            type="url"
            className="input-field"
            placeholder="Or paste image URL"
            value={url}
            onChange={(e) => {
              const next = e.target.value;
              clearBlobPreview();
              setUrl(next);
              setPreview(next);
              setError(null);
              onUploaded?.(next);
            }}
          />
          {uploading ? (
            <p className="text-xs text-brand">Uploading…</p>
          ) : null}
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}

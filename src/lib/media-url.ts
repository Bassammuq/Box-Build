/** Normalize legacy `/uploads/...` URLs to the media API path. */
export function normalizeMediaUrl(url: string | null | undefined): string {
  if (!url) return "";
  if (url.startsWith("/uploads/")) {
    return `/api/media/${url.slice("/uploads/".length)}`;
  }
  return url;
}

export function isLocalBlobUrl(url: string): boolean {
  return url.startsWith("blob:") || url.startsWith("data:");
}

/** Runtime-uploaded assets should skip next/image optimization edge cases. */
export function isRuntimeMediaUrl(url: string): boolean {
  return url.startsWith("/api/media/") || url.startsWith("/uploads/");
}

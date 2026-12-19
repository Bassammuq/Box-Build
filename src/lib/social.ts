/** Derive a short display label from a social profile URL. */
export function socialHandleFromUrl(
  url: string,
  fallback: string
): string {
  try {
    const { pathname } = new URL(url);
    const segment = pathname.split("/").filter(Boolean).pop();
    if (!segment) return fallback;
    const decoded = decodeURIComponent(segment);
    return decoded.startsWith("@") ? decoded : `@${decoded}`;
  } catch {
    return fallback;
  }
}

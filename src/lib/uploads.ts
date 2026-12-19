import { existsSync } from "fs";
import { mkdir, access } from "fs/promises";
import path from "path";

/** Persistent upload root (survives builds; not served via Next public/). */
export const UPLOAD_ROOT = path.join(process.cwd(), ".data", "uploads");

/** Legacy location used before the media API route existed. */
export const LEGACY_UPLOAD_ROOT = path.join(
  process.cwd(),
  "public",
  "uploads"
);

const EXT_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export function mimeFromFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return EXT_MIME[ext] ?? "application/octet-stream";
}

export function extensionFromMime(mime: string): string | null {
  switch (mime) {
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return null;
  }
}

/** Infer MIME when the browser leaves `file.type` empty (common on Windows). */
export function resolveImageMime(file: {
  type: string;
  name: string;
}): string | null {
  const raw = (file.type || "").toLowerCase().trim();
  if (raw === "image/jpg" || raw === "image/jpeg") return "image/jpeg";
  if (raw === "image/png" || raw === "image/webp" || raw === "image/gif") {
    return raw;
  }
  const fromName = mimeFromFilename(file.name);
  if (fromName.startsWith("image/")) return fromName;
  return null;
}

export function sanitizeUploadFolder(folder: string): string {
  return folder.replace(/[^a-z0-9-_]/gi, "") || "general";
}

/**
 * Resolve a relative upload path (folder/file.ext) to an absolute file on disk.
 * Checks the durable `.data/uploads` root first, then legacy `public/uploads`.
 */
export async function resolveUploadFile(
  relativeParts: string[]
): Promise<string | null> {
  if (relativeParts.length === 0) return null;

  const safeParts = relativeParts.map((part) => {
    const base = path.basename(part);
    if (!base || base === "." || base === "..") return null;
    return base;
  });
  if (safeParts.some((p) => p === null)) return null;

  const relative = path.join(...(safeParts as string[]));

  for (const root of [UPLOAD_ROOT, LEGACY_UPLOAD_ROOT]) {
    const normalizedRoot = path.normalize(root);
    const normalized = path.normalize(path.join(root, relative));
    if (
      normalized !== normalizedRoot &&
      !normalized.startsWith(normalizedRoot + path.sep)
    ) {
      continue;
    }
    try {
      await access(normalized);
      return normalized;
    } catch {
      // try next candidate
    }
  }

  return null;
}

export async function ensureUploadDir(folder: string): Promise<string> {
  const safeFolder = sanitizeUploadFolder(folder);
  const dir = path.join(UPLOAD_ROOT, safeFolder);
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
  return dir;
}

/** Public URL for a stored upload (served by /api/media). */
export function publicUploadUrl(folder: string, filename: string): string {
  const safeFolder = sanitizeUploadFolder(folder);
  return `/api/media/${safeFolder}/${filename}`;
}

export { normalizeMediaUrl } from "@/lib/media-url";

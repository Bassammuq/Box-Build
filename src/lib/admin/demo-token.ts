/**
 * Signed session token for the file-store admin (used when Supabase is not
 * configured). Uses Web Crypto so it works in both the Edge middleware and
 * Node server actions.
 *
 * Production requires ADMIN_PASSWORD and ADMIN_SESSION_SECRET to be set;
 * without them the admin login is disabled (fails closed).
 */

const DEV_PASSWORD = "admin123";
const DEV_SECRET = "dev-only-secret-change-me";

const isProd = () => process.env.NODE_ENV === "production";

export function getAdminPassword(): string | null {
  const fromEnv = process.env.ADMIN_PASSWORD;
  if (fromEnv) return fromEnv;
  return isProd() ? null : DEV_PASSWORD;
}

/** Admin login email (optional locally; set ADMIN_EMAIL on the server). */
export function getAdminEmail(): string | null {
  return process.env.ADMIN_EMAIL?.trim() || null;
}

function getSecret(): string | null {
  const fromEnv = process.env.ADMIN_SESSION_SECRET;
  if (fromEnv) return fromEnv;
  return isProd() ? null : DEV_SECRET;
}

const encoder = new TextEncoder();

async function sign(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createDemoToken(maxAgeSeconds: number): Promise<string | null> {
  const secret = getSecret();
  if (!secret) return null;
  const expires = String(Math.floor(Date.now() / 1000) + maxAgeSeconds);
  return `${expires}.${await sign(expires, secret)}`;
}

export async function verifyDemoToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = getSecret();
  if (!secret) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!/^\d+$/.test(expires) || Number(expires) < Date.now() / 1000) return false;
  return safeEqual(signature, await sign(expires, secret));
}

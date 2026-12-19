import {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
} from "libphonenumber-js";

/** Default region when the visitor omits a country code (Saudi market). */
export const DEFAULT_PHONE_COUNTRY = "SA" as const;

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

/** Letters (any script) with optional spaces, hyphens, apostrophes. */
const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

export function normalizeFullName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function isValidFullName(value: string): boolean {
  const name = normalizeFullName(value);
  if (name.length < 2 || name.length > 80) return false;
  if (!/\p{L}/u.test(name)) return false;
  if (/[\d_@#$%^*=+[\]{}|\\/<>~`]/.test(name)) return false;
  return NAME_PATTERN.test(name);
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string): boolean {
  const email = normalizeEmail(value);
  if (!email || email.length > 254) return false;
  if (/\s/.test(value)) return false;
  if (!EMAIL_PATTERN.test(email)) return false;
  const [, domain] = email.split("@");
  if (!domain || !domain.includes(".")) return false;
  const tld = domain.split(".").pop() ?? "";
  if (tld.length < 2) return false;
  return true;
}

export function isValidPhone(value: string | undefined | null): boolean {
  if (value == null) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;

  // Reject obvious junk: letters, too few digits, repeated same digit only.
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  if (isValidPhoneNumber(trimmed, DEFAULT_PHONE_COUNTRY)) return true;
  if (isValidPhoneNumber(trimmed)) return true;

  const parsed = parsePhoneNumberFromString(trimmed, DEFAULT_PHONE_COUNTRY);
  return Boolean(parsed?.isValid());
}

export function formatPhoneE164(
  value: string | undefined | null
): string | null {
  if (!value?.trim()) return null;
  const parsed =
    parsePhoneNumberFromString(value.trim(), DEFAULT_PHONE_COUNTRY) ??
    parsePhoneNumberFromString(value.trim());
  if (!parsed?.isValid()) return null;
  return parsed.format("E.164");
}

export type ContactPayload = {
  fullName: string;
  email: string;
  phone?: string;
  serviceRequired: string;
  projectDetails: string;
};

export type ContactFieldErrors = Partial<
  Record<keyof ContactPayload, string>
>;

export function validateContactPayload(
  raw: ContactPayload,
  messages: {
    fullNameRequired: string;
    fullNameInvalid: string;
    emailRequired: string;
    emailInvalid: string;
    phoneInvalid: string;
    serviceRequired: string;
    projectDetailsRequired: string;
    projectDetailsMin: string;
  }
): { ok: true; data: ContactPayload } | { ok: false; errors: ContactFieldErrors } {
  const errors: ContactFieldErrors = {};

  const fullName = normalizeFullName(raw.fullName ?? "");
  if (!fullName) {
    errors.fullName = messages.fullNameRequired;
  } else if (!isValidFullName(fullName)) {
    errors.fullName = messages.fullNameInvalid;
  }

  const email = normalizeEmail(raw.email ?? "");
  if (!email) {
    errors.email = messages.emailRequired;
  } else if (!isValidEmail(raw.email ?? "")) {
    errors.email = messages.emailInvalid;
  }

  const phoneRaw = (raw.phone ?? "").trim();
  if (phoneRaw && !isValidPhone(phoneRaw)) {
    errors.phone = messages.phoneInvalid;
  }

  const serviceRequired = (raw.serviceRequired ?? "").trim();
  if (!serviceRequired) {
    errors.serviceRequired = messages.serviceRequired;
  }

  const projectDetails = (raw.projectDetails ?? "").trim();
  if (!projectDetails) {
    errors.projectDetails = messages.projectDetailsRequired;
  } else if (projectDetails.length < 20) {
    errors.projectDetails = messages.projectDetailsMin;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      fullName,
      email,
      phone: phoneRaw ? formatPhoneE164(phoneRaw) ?? phoneRaw : "",
      serviceRequired,
      projectDetails,
    },
  };
}

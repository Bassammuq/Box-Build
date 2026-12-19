import nodemailer from "nodemailer";

/**
 * SMTP notifications (Hostinger by default).
 *
 * Configured through environment variables (see .env.example):
 *   SMTP_USER / SMTP_PASS   mailbox login + password (required)
 *   SMTP_HOST / SMTP_PORT   default smtp.hostinger.com / 465 (SSL/TLS)
 *   SMTP_FROM               default: SMTP_USER
 *   NOTIFY_EMAIL            default: admin@BoxBuild.info
 *
 * Sending never throws — a mail problem must not break the contact form.
 */

const DEFAULT_HOST = "smtp.hostinger.com";
const DEFAULT_PORT = 465;
const DEFAULT_NOTIFY_EMAIL = "admin@BoxBuild.info";
const SEND_TIMEOUT_MS = 12_000;

export type ContactNotification = {
  fullName: string;
  email: string;
  phone?: string | null;
  service?: string | null;
  projectDetails: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Strip CR/LF so user input can never inject extra mail headers. */
function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendContactNotification(
  message: ContactNotification
): Promise<{ sent: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    console.warn(
      "[email] SMTP_USER / SMTP_PASS are not set — contact notification skipped."
    );
    return { sent: false, error: "SMTP is not configured." };
  }

  const user = process.env.SMTP_USER as string;
  const pass = process.env.SMTP_PASS as string;
  const port = Number(process.env.SMTP_PORT) || DEFAULT_PORT;
  const to = process.env.NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || DEFAULT_HOST,
    port,
    secure: port === 465, // SSL/TLS on 465
    auth: { user, pass },
    connectionTimeout: SEND_TIMEOUT_MS,
    greetingTimeout: SEND_TIMEOUT_MS,
    socketTimeout: SEND_TIMEOUT_MS,
  });

  const name = singleLine(message.fullName);
  const phone = message.phone ? singleLine(message.phone) : "—";
  const service = message.service ? singleLine(message.service) : "—";
  const receivedAt = new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Riyadh",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const text = [
    "New message from the Box Build website contact form",
    "",
    `Name: ${name}`,
    `Email: ${singleLine(message.email)}`,
    `Phone: ${phone}`,
    `Service: ${service}`,
    `Received: ${receivedAt} (Riyadh)`,
    "",
    "Project details:",
    message.projectDetails,
  ].join("\n");

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 16px 6px 0;color:#6b7280;font-size:13px;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:6px 0;color:#2d2f33;font-size:14px">${value}</td></tr>`;

  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#f7f8f9;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb">
    <div style="background:#2d2f33;padding:20px 24px;border-bottom:3px solid #01a6b0">
      <p style="margin:0;color:#4fd3da;font-size:12px;letter-spacing:2px;text-transform:uppercase">Box Build Construction</p>
      <h1 style="margin:6px 0 0;color:#ffffff;font-size:20px">New contact form message</h1>
    </div>
    <div style="padding:24px">
      <table style="border-collapse:collapse">
        ${row("Name", escapeHtml(name))}
        ${row("Email", `<a href="mailto:${escapeHtml(message.email)}" style="color:#01a6b0">${escapeHtml(message.email)}</a>`)}
        ${row("Phone", escapeHtml(phone))}
        ${row("Service", escapeHtml(service))}
        ${row("Received", `${escapeHtml(receivedAt)} (Riyadh)`)}
      </table>
      <p style="margin:24px 0 8px;color:#6b7280;font-size:13px">Project details</p>
      <div style="padding:16px;background:#f7f8f9;border-left:3px solid #01a6b0;color:#2d2f33;font-size:14px;line-height:1.6;white-space:pre-wrap">${escapeHtml(message.projectDetails)}</div>
      <p style="margin:24px 0 0;color:#9ca3af;font-size:12px">Reply to this email to answer ${escapeHtml(name)} directly.</p>
    </div>
  </div>
</body></html>`;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"Box Build Website" <${user}>`,
      to,
      replyTo: `"${name.replace(/"/g, "")}" <${message.email}>`,
      subject: `New website enquiry — ${name}${service !== "—" ? ` (${service})` : ""}`,
      text,
      html,
    });
    return { sent: true };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown error";
    console.error("[email] Failed to send contact notification:", reason);
    return { sent: false, error: reason };
  } finally {
    transporter.close();
  }
}

import axios from "axios";
import { config } from "../config";

export interface OutgoingMail {
  to: string;
  subject: string;
  html: string;
  text: string;
  amp?: string;
}

export const mailConfigured = () => config.resendApiKey !== null;

const resend = axios.create({ baseURL: "https://api.resend.com", timeout: 15_000 });

const sendgrid = axios.create({ baseURL: "https://api.sendgrid.com", timeout: 15_000 });

/** Rethrows as a plain Error: an AxiosError carries the request config, including the Authorization header. */
function plainError(error: unknown, messageOf: (data: unknown) => string | undefined): Error {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error : new Error("Sending failed");
  const status = error.response?.status;
  return new Error(messageOf(error.response?.data) ?? (status ? `Mail provider answered ${status}` : error.message));
}

/**
 * A message with an AMP part goes through SendGrid, whose API accepts one;
 * Resend's does not, and its SMTP relay drops the part. The parts must be in
 * this order: text, AMP, HTML. SendGrid's own link rewriting and open pixel
 * are switched off, so every address in the email stays the signed one.
 */
async function sendWithAmp(mail: OutgoingMail & { amp: string }): Promise<string> {
  const from = /^(.*)<([^>]+)>$/.exec(config.mailFrom);
  try {
    const response = await sendgrid.post(
      "/v3/mail/send",
      {
        personalizations: [{ to: [{ email: mail.to }] }],
        from: from ? { name: from[1]!.trim(), email: from[2]!.trim() } : { email: config.mailFrom },
        subject: mail.subject,
        content: [
          { type: "text/plain", value: mail.text },
          { type: "text/x-amp-html", value: mail.amp },
          { type: "text/html", value: mail.html },
        ],
        tracking_settings: {
          click_tracking: { enable: false, enable_text: false },
          open_tracking: { enable: false },
        },
      },
      { headers: { Authorization: `Bearer ${config.sendgridApiKey}` } },
    );
    return String(response.headers["x-message-id"] ?? "sendgrid");
  } catch (error) {
    throw plainError(error, (data) => (data as { errors?: { message?: string }[] } | undefined)?.errors?.[0]?.message);
  }
}

export async function sendMail(mail: OutgoingMail): Promise<string> {
  if (mail.amp) return sendWithAmp({ ...mail, amp: mail.amp });
  try {
    const { data } = await resend.post<{ id?: string }>(
      "/emails",
      { from: config.mailFrom, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text },
      { headers: { Authorization: `Bearer ${config.resendApiKey}` } },
    );
    if (!data.id) throw new Error("Mail provider answered without a message id");
    return data.id;
  } catch (error) {
    throw plainError(error, (data) => (data as { message?: string } | undefined)?.message);
  }
}

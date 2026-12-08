import axios from "axios";
import nodemailer from "nodemailer";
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

/**
 * Resend's HTTP API has no field for an AMP part, so a message that has one
 * goes through Resend's SMTP relay, where nodemailer builds the three parts
 * itself (text, AMP, HTML, in the order Gmail asks for).
 */
const smtp = () =>
  nodemailer.createTransport({
    host: "smtp.resend.com",
    // Resend's alternative TLS port. Hosts such as Railway block the standard
    // mail ports (25, 465, 587) on smaller plans, and a blocked port just hangs.
    port: 2465,
    secure: true,
    auth: { user: "resend", pass: config.resendApiKey ?? "" },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });

export async function sendMail(mail: OutgoingMail): Promise<string> {
  if (mail.amp) {
    try {
      const info = await smtp().sendMail({ from: config.mailFrom, ...mail });
      return info.messageId;
    } catch (error) {
      // Plain message only: the transport's error object can carry the credentials.
      throw new Error(error instanceof Error ? error.message : "SMTP send failed");
    }
  }
  try {
    const { data } = await resend.post<{ id?: string }>(
      "/emails",
      { from: config.mailFrom, ...mail },
      { headers: { Authorization: `Bearer ${config.resendApiKey}` } },
    );
    if (!data.id) throw new Error("Mail provider answered without a message id");
    return data.id;
  } catch (error) {
    // Rethrow as a plain Error: an AxiosError carries the request config,
    // including the Authorization header, and the caller logs what it catches.
    if (axios.isAxiosError<{ message?: string }>(error)) {
      const status = error.response?.status;
      throw new Error(
        error.response?.data?.message ?? (status ? `Mail provider answered ${status}` : error.message),
      );
    }
    throw error;
  }
}

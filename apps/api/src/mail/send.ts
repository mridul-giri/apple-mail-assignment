import axios from "axios";
import { config } from "../config";

export interface OutgoingMail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export const mailConfigured = () => config.resendApiKey !== null;

const resend = axios.create({ baseURL: "https://api.resend.com", timeout: 15_000 });

/** Sends one email through Resend's HTTP API and returns the provider's message id. */
export async function sendMail(mail: OutgoingMail): Promise<string> {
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

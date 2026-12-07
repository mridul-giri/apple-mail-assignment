import axios from "axios";
import type { ProductView, SendDetail, SendSummary, SendTemplate } from "@repo/core";

export type {
  EventView,
  ProductView,
  ReviewView,
  SendDetail,
  SendStatus,
  SendSummary,
  SendTemplate,
  Verdict,
} from "@repo/core";

/** Thrown for any non-2xx answer; `status` 401 means the session is missing or over. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Same origin as the page (Next.js forwards /api), so the session cookie goes along by itself. */
const http = axios.create({ baseURL: "/api" });

async function request<T>(method: "GET" | "POST", path: string, data?: unknown): Promise<T> {
  try {
    const response = await http.request<T>({ method, url: path, data });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError<{ error?: string }>(error) && error.response) {
      throw new ApiError(error.response.status, error.response.data?.error ?? "Request failed.");
    }
    throw error;
  }
}

export const api = {
  session: () => request<{ signedIn: boolean }>("GET", "/session"),
  login: (email: string, password: string) =>
    request<{ signedIn: boolean }>("POST", "/login", { email, password }),
  logout: () => request<{ signedIn: boolean }>("POST", "/logout"),
  products: () => request<ProductView[]>("GET", "/products"),
  sends: () => request<SendSummary[]>("GET", "/sends"),
  send: (id: string) => request<SendDetail>("GET", `/sends/${encodeURIComponent(id)}`),
  createSend: (input: { email: string; productId: string; template: SendTemplate; note: string }) =>
    request<SendSummary>("POST", "/sends", input),
};

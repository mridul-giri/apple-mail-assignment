import type { Request } from "express";
import { classifyVia, isExpired, verifyToken, type EventKind, type TokenPayload } from "@repo/core";
import { prisma, type Prisma } from "@repo/db";
import { config } from "../config";
import { publishChange } from "./bus";
import { resolveSend } from "./resolve";

export type SendWithProduct = Prisma.SendModel & { product: Prisma.ProductModel };

export interface Identified {
  payload: TokenPayload | null;
  send: SendWithProduct | null;
  rejected: "bad_token" | "unknown_send" | "expired" | "wrong_endpoint" | "bad_form" | "bad_sender" | null;
}

export async function identify(token: string, allowedKinds: EventKind[]): Promise<Identified> {
  const payload = verifyToken(token, config.tokenSecret);
  if (!payload) return { payload: null, send: null, rejected: "bad_token" };

  const send = await prisma.send.findUnique({
    where: { id: payload.sendId },
    include: { product: true },
  });
  if (!send) return { payload, send: null, rejected: "unknown_send" };
  if (!allowedKinds.includes(payload.kind)) return { payload, send, rejected: "wrong_endpoint" };
  if (isExpired(send.createdAt)) return { payload, send, rejected: "expired" };
  return { payload, send, rejected: null };
}

/**
 * Stores the request exactly as received. This is the only write a public
 * request makes; the review is worked out afterwards by the resolver.
 */
export async function recordEvent(
  req: Request,
  who: Identified,
  override?: { kind: EventKind; value: string; comment?: string | null },
): Promise<void> {
  const startedAt = performance.now();
  const userAgent = req.get("user-agent") ?? "";
  const ip = req.ip ?? "";

  const event = await prisma.rawEvent.create({
    data: {
      sendId: who.send?.id ?? null,
      kind: override?.kind ?? who.payload?.kind ?? null,
      value: override?.value ?? who.payload?.value ?? null,
      rejected: who.rejected,
      method: req.method,
      url: req.originalUrl.slice(0, 2000),
      userAgent: userAgent.slice(0, 1000),
      ip,
      headers: req.headers as Record<string, string | string[]>,
      via: classifyVia(userAgent, ip),
      comment: override?.comment ?? null,
    },
  });

  console.log(
    JSON.stringify({
      msg: "raw_event",
      id: event.id,
      send: event.sendId,
      kind: event.kind,
      value: event.value,
      rejected: event.rejected,
      via: event.via,
      ip,
      ua: userAgent,
      storeMs: Math.round(performance.now() - startedAt),
    }),
  );
}

/** Recomputes the send's review and tells the dashboard. Safe to call any number of times. */
export async function afterEvent(sendId: string | null): Promise<void> {
  try {
    if (sendId) {
      const startedAt = performance.now();
      await resolveSend(sendId);
      console.log(JSON.stringify({ msg: "resolved", send: sendId, resolveMs: Math.round(performance.now() - startedAt) }));
    }
  } catch (error) {
    console.error("resolver failed", { sendId, error });
  }
  publishChange(sendId);
}

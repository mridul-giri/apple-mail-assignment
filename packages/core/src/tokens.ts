import { createHmac, timingSafeEqual } from "node:crypto";
import { parseSelection } from "./selection";
import { PROBES, type TokenKind } from "./types";

/**
 * A token is "sendId.kind.value.signature".
 *
 * The send id is random and is the only identity in the URL: recipient, order
 * and product are looked up in the database. The signature is an HMAC-SHA256
 * over the first three parts, so changing the send, the kind or the value
 * (a 3 into a 5) makes the token invalid.
 */
export interface TokenPayload {
  sendId: string;
  kind: TokenKind;
  value: string;
}

const SEND_ID = /^[A-Za-z0-9_-]{8,32}$/;
// 16 bytes (128 bits) of the MAC keeps URLs short and is far beyond guessing.
const SIGNATURE_BYTES = 16;

function isValidValue(kind: string, value: string): kind is TokenKind {
  switch (kind) {
    case "open":
    case "decoy":
      return value === "0";
    case "star":
    case "link":
      return /^[1-5]$/.test(value);
    case "confirm":
      return parseSelection(value) !== null;
    case "probe":
      return (PROBES as readonly string[]).includes(value);
    default:
      return false;
  }
}

function signature(body: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(body).digest().subarray(0, SIGNATURE_BYTES);
}

export function signToken(payload: TokenPayload, secret: string): string {
  if (!SEND_ID.test(payload.sendId)) throw new Error("invalid send id");
  if (!isValidValue(payload.kind, payload.value)) {
    throw new Error(`invalid value "${payload.value}" for kind "${payload.kind}"`);
  }
  const body = `${payload.sendId}.${payload.kind}.${payload.value}`;
  return `${body}.${signature(body, secret).toString("base64url")}`;
}

/** Returns the payload when the token is well formed and the signature matches; otherwise null. */
export function verifyToken(token: string, secret: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [sendId, kind, value, sig] = parts as [string, string, string, string];
  if (!SEND_ID.test(sendId) || !isValidValue(kind, value)) return null;

  const given = Buffer.from(sig, "base64url");
  const expected = signature(`${sendId}.${kind}.${value}`, secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return { sendId, kind, value };
}

/** Tokens stop being accepted this long after the email was sent. */
export const TOKEN_TTL_DAYS = 30;

export function isExpired(sentAt: Date, now: Date = new Date()): boolean {
  return now.getTime() - sentAt.getTime() > TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;
}

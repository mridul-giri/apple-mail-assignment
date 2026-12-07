import { describe, expect, it } from "vitest";
import { isExpired, signToken, verifyToken } from "./tokens";
import { PROBES } from "./types";

const SECRET = "test-secret";
const SEND = "abcDEF123_-xyz00";

describe("tokens", () => {
  it("round-trips a payload", () => {
    const token = signToken({ sendId: SEND, kind: "link", value: "4" }, SECRET);
    expect(verifyToken(token, SECRET)).toEqual({ sendId: SEND, kind: "link", value: "4" });
  });

  it("contains nothing but the send id, kind, value and signature", () => {
    const token = signToken({ sendId: SEND, kind: "confirm", value: "5-3" }, SECRET);
    expect(token).toMatch(new RegExp(`^${SEND}\\.confirm\\.5-3\\.[A-Za-z0-9_-]{22}$`));
  });

  it("rejects an edited rating", () => {
    const token = signToken({ sendId: SEND, kind: "link", value: "3" }, SECRET);
    expect(verifyToken(token.replace(".link.3.", ".link.5."), SECRET)).toBeNull();
  });

  it("rejects a token moved to another send or another kind", () => {
    const token = signToken({ sendId: SEND, kind: "star", value: "5" }, SECRET);
    expect(verifyToken(token.replace(SEND, "otherSend0000000"), SECRET)).toBeNull();
    expect(verifyToken(token.replace(".star.", ".link."), SECRET)).toBeNull();
  });

  it("rejects a token signed with another secret", () => {
    const token = signToken({ sendId: SEND, kind: "open", value: "0" }, "other-secret");
    expect(verifyToken(token, SECRET)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    for (const bad of ["", "a.b.c", "....", `${SEND}.link.4.`, `${SEND}.link.9.AAAA`, "x".repeat(500)]) {
      expect(verifyToken(bad, SECRET)).toBeNull();
    }
  });

  it("refuses to sign values a kind does not allow", () => {
    expect(() => signToken({ sendId: SEND, kind: "star", value: "6" }, SECRET)).toThrow();
    expect(() => signToken({ sendId: SEND, kind: "confirm", value: "4-8" }, SECRET)).toThrow();
    expect(() => signToken({ sendId: "has.dot", kind: "open", value: "0" }, SECRET)).toThrow();
  });

  it("signs the known probes and no other probe value", () => {
    for (const value of PROBES) {
      const token = signToken({ sendId: SEND, kind: "probe", value }, SECRET);
      expect(verifyToken(token, SECRET)).toEqual({ sendId: SEND, kind: "probe", value });
    }
    expect(() => signToken({ sendId: SEND, kind: "probe", value: "4-0" }, SECRET)).toThrow();
  });

  it("expires 30 days after the send", () => {
    const sentAt = new Date("2026-01-01T00:00:00Z");
    expect(isExpired(sentAt, new Date("2026-01-30T00:00:00Z"))).toBe(false);
    expect(isExpired(sentAt, new Date("2026-02-01T00:00:00Z"))).toBe(true);
  });
});

import { randomBytes, randomInt } from "node:crypto";
import type { Request, Response } from "express";
import { prisma } from "@repo/db";
import { publishChange } from "../events/bus";
import { mailConfigured, sendMail } from "../mail/send";
import { createSendSchema, firstIssue } from "../schemas";
import { emailForSend } from "../sends/email";
import { toDetail, toSummary } from "../sends/view";

type SendRequest = Request<{ id: string }>;

const include = { product: true, events: true, review: true } as const;

/** GET /api/products: the made-up products, for the send form. */
export async function listProducts(_req: Request, res: Response): Promise<void> {
  res.json(await prisma.product.findMany({ orderBy: { name: "asc" } }));
}

/** GET /api/sends: the 100 newest sends, newest first. */
export async function listSends(_req: Request, res: Response): Promise<void> {
  const sends = await prisma.send.findMany({ include, orderBy: { createdAt: "desc" }, take: 100 });
  res.json(sends.map(toSummary));
}

/** GET /api/sends/<id>: one send with every raw event and its verdict. */
export async function getSend(req: SendRequest, res: Response): Promise<void> {
  const send = await prisma.send.findUnique({ where: { id: req.params.id }, include });
  if (!send) res.status(404).json({ error: "No such send." });
  else res.json(toDetail(send));
}

/** GET /api/sends/<id>/email: the HTML that was (or would be) emailed, with every beacon disabled. */
export async function previewSendEmail(req: SendRequest, res: Response): Promise<void> {
  const send = await prisma.send.findUnique({ where: { id: req.params.id }, include });
  if (!send) res.status(404).send("No such send.");
  else res.type("html").send(emailForSend(send, { live: false }).html);
}

/** POST /api/sends: creates a send with a made-up order and emails the review request. */
export async function createSend(req: Request, res: Response): Promise<void> {
  const input = createSendSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: firstIssue(input.error) });
    return;
  }
  const { email, productId, template, note } = input.data;
  if (!(await prisma.product.findUnique({ where: { id: productId } }))) {
    res.status(400).json({ error: "Pick a product." });
    return;
  }

  const created = await prisma.send.create({
    data: {
      // 96 random bits: the only identity that appears in URLs.
      id: randomBytes(12).toString("base64url"),
      recipientEmail: email,
      productId,
      orderId: `ORD-${randomInt(100000, 999999)}`,
      template,
      note,
    },
    include,
  });

  let outcome: { providerId?: string; mailError?: string };
  if (!mailConfigured()) {
    outcome = { mailError: "RESEND_API_KEY is not set, so no email was sent." };
  } else {
    try {
      const mail = emailForSend(created);
      outcome = { providerId: await sendMail({ to: email, ...mail }) };
    } catch (error) {
      console.error("mail failed", { sendId: created.id, error });
      outcome = { mailError: error instanceof Error ? error.message : "Sending failed." };
    }
  }

  const send = await prisma.send.update({ where: { id: created.id }, data: outcome, include });
  publishChange(send.id);
  res.status(201).json(toSummary(send));
}

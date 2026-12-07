import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { prisma } from "@repo/db";
import { config } from "../config";

const COST = 10;

/**
 * A hash of a random value, compared when the email is unknown, so a wrong
 * email takes as long as a wrong password and reveals nothing.
 */
const DUMMY_HASH = bcrypt.hashSync(randomBytes(16).toString("hex"), COST);

/**
 * Runs at every start: creates the seed user from SEED_USER_EMAIL and
 * SEED_USER_PASSWORD, or stores a new hash when the password in .env changed.
 */
export async function ensureSeedUser(): Promise<void> {
  const { email, password } = config.seedUser;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && (await bcrypt.compare(password, existing.passwordHash))) {
    console.log(`seed user ready: ${email}`);
    return;
  }
  const passwordHash = await bcrypt.hash(password, COST);
  await prisma.user.upsert({ where: { email }, create: { email, passwordHash }, update: { passwordHash } });
  console.log(`seed user ${existing ? "password updated" : "created"}: ${email}`);
}

/** The user's id when the email and password match; otherwise null. */
export async function verifyLogin(email: string, password: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { email } });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  return user && matches ? user.id : null;
}

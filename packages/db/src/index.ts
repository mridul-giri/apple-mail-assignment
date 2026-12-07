import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "./generated/client";

const connectionString = process.env["DATABASE_URL"];
if (!connectionString) throw new Error("DATABASE_URL is not set");

export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

export { Prisma };

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Prisma 7 requires a driver adapter for the app's runtime connection (the
// CLI gets its own connection from prisma.config.ts). Standard Next.js
// dev-mode singleton — prevents exhausting the Postgres connection pool
// from hot-reload creating a new PrismaClient on every edit.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** False when DATABASE_URL is missing, a placeholder, or a local URL on Vercel. */
export function hasDatabase(): boolean {
  const url = process.env.DATABASE_URL;
  if (!url || url.includes("placeholder")) return false;
  return !(process.env.VERCEL && (url.includes("localhost") || url.includes("127.0.0.1")));
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

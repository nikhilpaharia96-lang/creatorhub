import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env";

/**
 * Singleton Prisma client. Prisma 7 no longer bundles a Rust query
 * engine: it talks to Postgres through a driver adapter, so the
 * connection string is passed to the adapter here (and to the CLI via
 * prisma.config.ts). The singleton prevents exhausting the connection
 * pool from repeated instantiation under hot-reload in dev.
 */
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

function createClient(): PrismaClient {
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const prisma = global.__prisma ?? createClient();

if (env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}

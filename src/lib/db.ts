import { PrismaClient } from "@prisma/client";

let client: PrismaClient | null = null;

/**
 * Returns true when the DATABASE_URL environment variable is set.
 * Used to degrade gracefully when no database is configured.
 */
export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Lazily create (and memoize) the PrismaClient singleton.
 * Importing this module never connects to the database,
 * so the app can boot without a reachable database.
 */
export function getDb(): PrismaClient {
  if (!client) {
    client = new PrismaClient();
  }
  return client;
}

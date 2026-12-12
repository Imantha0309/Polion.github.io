import { getDb, isDbConfigured } from "@/lib/db";
import type { Website } from "@/types";

export interface WebsiteInput {
  name: string;
  domain?: string | null;
}

export async function listWebsites(ownerId: string): Promise<Website[]> {
  if (!isDbConfigured()) {
    return [];
  }
  try {
    const db = getDb();
    const rows = await db.website.findMany({
      where: { ownerId },
      include: {
        owner: true,
        pages: { orderBy: { order: "asc" } },
        published: true,
      },
    });
    return rows.map((row) => ({
      ...row,
      pages: row.pages ?? [],
      owner: row.owner ?? null,
      published: row.published ?? null,
    }));
  } catch (error) {
    console.error("Database error while listing websites:", error);
    return [];
  }
}

export async function getWebsite(id: string): Promise<Website | null> {
  if (!isDbConfigured()) {
    return null;
  }
  try {
    const db = getDb();
    const row = await db.website.findUnique({
      where: { id },
      include: {
        owner: true,
        pages: { orderBy: { order: "asc" } },
        published: true,
      },
    });
    if (!row) {
      return null;
    }
    return {
      ...row,
      pages: row.pages ?? [],
      owner: row.owner ?? null,
      published: row.published ?? null,
    };
  } catch (error) {
    console.error("Database error while getting website:", error);
    return null;
  }
}

export async function createWebsite(
  ownerId: string,
  data: WebsiteInput
): Promise<Website> {
  if (!isDbConfigured()) {
    throw new Error("DATABASE_URL is not set");
  }
  try {
    const db = getDb();
    const row = await db.website.create({
      data: {
        name: data.name,
        domain: data.domain ?? null,
        ownerId,
      },
      include: { owner: true, pages: true, published: true },
    });
    return {
      ...row,
      pages: row.pages ?? [],
      owner: row.owner ?? null,
      published: row.published ?? null,
    };
  } catch (error) {
    console.error("Database error while creating website:", error);
    throw error;
  }
}

export async function deleteWebsite(id: string): Promise<void> {
  try {
    const db = getDb();
    await db.website.delete({ where: { id } });
  } catch (error) {
    console.error("Database error while deleting website:", error);
    throw error;
  }
}

export async function setPageOrder(
  websiteId: string,
  orderedIds: string[]
): Promise<void> {
  try {
    const db = getDb();
    await db.$transaction(async (tx) => {
      for (let i = 0; i < orderedIds.length; i++) {
        await tx.websitePage.update({
          where: { id: orderedIds[i] },
          data: { order: i },
        });
      }
    });
  } catch (error) {
    console.error("Database error while setting page order:", error);
    throw error;
  }
}

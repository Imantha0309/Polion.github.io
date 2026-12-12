import { getDb, isDbConfigured } from "@/lib/db";
import type { Template } from "@/types";

export async function listTemplates(): Promise<Template[]> {
  if (!isDbConfigured()) {
    return [];
  }
  try {
    const db = getDb();
    return await db.template.findMany({
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("Database error while listing templates:", error);
    return [];
  }
}

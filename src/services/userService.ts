import { getDb, isDbConfigured } from "@/lib/db";
import type { User } from "@/types";

export async function findUserByEmail(
  email: string
): Promise<User | null> {
  if (!isDbConfigured()) {
    return null;
  }
  try {
    const db = getDb();
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return null;
    }
    return {
      id: user.id,
      name: user.name ?? null,
      email: user.email,
      emailVerified: user.emailVerified ?? null,
      image: user.image ?? null,
    };
  } catch (error) {
    console.error("Database error while finding user:", error);
    return null;
  }
}

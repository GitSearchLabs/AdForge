import { db } from "@/lib/db/drizzle";
import { sql } from "drizzle-orm";

const USER_DAILY_LIMIT = 10;
const GLOBAL_DAILY_LIMIT = 50;

export async function checkRateLimit(userId: number): Promise<{
  allowed: boolean;
  reason?: string;
  remaining?: number;
}> {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  // Check global daily cap
  const globalResult = await db.execute(
    sql`SELECT COUNT(*) as count FROM generation_usage WHERE created_at > ${oneDayAgo}`
  );
  const globalCount = Number((globalResult[0] as any).count);

  if (globalCount >= GLOBAL_DAILY_LIMIT) {
    return {
      allowed: false,
      reason: "Daily generation cap reached. Resets in 24 hours.",
    };
  }

  // Check per-user daily cap
  const userResult = await db.execute(
    sql`SELECT COUNT(*) as count FROM generation_usage WHERE user_id = ${userId} AND created_at > ${oneDayAgo}`
  );
  const userCount = Number((userResult[0] as any).count);

  if (userCount >= USER_DAILY_LIMIT) {
    return {
      allowed: false,
      reason: `You've used all ${USER_DAILY_LIMIT} daily generations. Resets in 24 hours.`,
      remaining: 0,
    };
  }

  return {
    allowed: true,
    remaining: USER_DAILY_LIMIT - userCount - 1,
  };
}

export async function recordGeneration(userId: number): Promise<void> {
  await db.execute(
    sql`INSERT INTO generation_usage (user_id) VALUES (${userId})`
  );
}

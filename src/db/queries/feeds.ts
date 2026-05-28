import { db } from "..";
import { eq, sql } from "drizzle-orm";
import { feeds, users, posts } from "../../schema";
import { randomUUID } from "crypto";

export async function createFeed(name: string, url: string, userId: string) {
  const id = randomUUID();
  const [result] = await db
    .insert(feeds)
    .values({ id, name, url, userId })
    .onConflictDoNothing()
    .returning();

  if (result) {
    return result;
  }

  const [existing] = await db.select().from(feeds).where(eq(feeds.url, url));
  if (!existing) {
    throw new Error("Failed to insert feed and no existing feed found.");
  }

  return existing;
}

export async function getAllFeedsWithUsers() {
  const results = await db
    .select()
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));

  return results.map((result) => ({
    feed: result.feeds,
    user: result.users,
  }));
}

export async function getFeedByUrl(url: string) {
  const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
  return result;
}

export async function getNextFeedToFetch() {
  const [result] = await db
    .select()
    .from(feeds)
    .orderBy(sql`feeds.last_fetched_at NULLS FIRST`)
    .limit(1);

  return result;
}

export async function markFeedFetched(feedId: string) {
  const now = new Date();
  await db
    .update(feeds)
    .set({ lastFetchedAt: now, updatedAt: now })
    .where(eq(feeds.id, feedId));
}

export function printFeed(feed: Feed, user: User) {
  console.log("Feed created successfully:");
  console.log(`  id: ${feed.id}`);
  console.log(`  name: ${feed.name}`);
  console.log(`  url: ${feed.url}`);
  console.log(`  user_id: ${feed.userId}`);
  console.log(`  created_at: ${feed.createdAt}`);
  console.log(`  updated_at: ${feed.updatedAt}`);
  console.log(`  added_by: ${user.name}`);
}

export type Feed = typeof feeds.$inferSelect;
export type User = typeof users.$inferSelect;
export type Post = typeof posts.$inferSelect;

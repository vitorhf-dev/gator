import { db } from "..";
import { desc, eq } from "drizzle-orm";
import { posts, feedFollows, feeds } from "../../schema";
import { randomUUID } from "crypto";

export async function createPost(
  title: string,
  url: string,
  description: string | null,
  publishedAt: Date | null,
  feedId: string,
) {
  const id = randomUUID();
  const [result] = await db
    .insert(posts)
    .values({ id, title, url, description, publishedAt, feedId })
    .onConflictDoNothing()
    .returning();

  return result;
}

export async function getPostsForUser(userId: string, limit: number = 2) {
  const results = await db
    .select({
      post: posts,
      feed: feeds,
    })
    .from(posts)
    .innerJoin(feeds, eq(posts.feedId, feeds.id))
    .innerJoin(feedFollows, eq(feeds.id, feedFollows.feedId))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);

  return results.map((r) => ({
    post: r.post,
    feed: r.feed,
  }));
}

import { db } from "..";
import { eq, and } from "drizzle-orm";
import { feedFollows, feeds, users } from "../../schema";

export async function createFeedFollow(userId: string, feedId: string) {
  const [inserted] = await db.insert(feedFollows).values({ userId, feedId }).returning();

  const [result] = await db
    .select()
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.id, inserted.id));

  return {
    feedFollow: result.feed_follows,
    user: result.users,
    feed: result.feeds,
  };
}

export async function getFeedFollowsForUser(userId: string) {
  const results = await db
    .select()
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(users.id, userId));

  return results.map((r) => ({ feedFollow: r.feed_follows, user: r.users, feed: r.feeds }));
}

export async function deleteFeedFollowByUserAndFeedUrl(userId: string, feedUrl: string) {
  const feed = await db
    .select()
    .from(feeds)
    .where(eq(feeds.url, feedUrl));

  if (feed.length === 0) {
    throw new Error(`Feed not found for url: ${feedUrl}`);
  }

  const feedId = feed[0].id;

  const result = await db
    .delete(feedFollows)
    .where(and(eq(feedFollows.userId, userId), eq(feedFollows.feedId, feedId)))
    .returning();

  if (result.length === 0) {
    throw new Error(`User is not following this feed`);
  }

  return result[0];
}

export type FeedFollow = typeof feedFollows.$inferSelect;
export type Feed = typeof feeds.$inferSelect;
export type User = typeof users.$inferSelect;

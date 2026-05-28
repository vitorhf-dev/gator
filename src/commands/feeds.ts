import { readConfig } from "../config";
import { createFeed, getAllFeedsWithUsers, printFeed, getFeedByUrl } from "../db/queries/feeds";
import { createFeedFollow, deleteFeedFollowByUserAndFeedUrl } from "../db/queries/feedFollows";
import { getFeedFollowsForUser } from "../db/queries/feedFollows";
import { getPostsForUser } from "../db/queries/posts";
import { getUserByName } from "../db/queries/users";
import type { UserCommandHandler, CommandHandler } from "./commands";
import type { User } from "./commands";

export const handlerAddFeed: UserCommandHandler = async (cmdName: string, user: User, ...args: string[]): Promise<void> => {
  if (args.length !== 2) {
    throw new Error("addfeed command requires exactly two arguments: name and url");
  }

  const [name, url] = args;

  const existing = await getFeedByUrl(url);
  if (existing) {
    throw new Error(`Feed already exists for url: ${url}`);
  }

  const feed = await createFeed(name, url, user.id);
  printFeed(feed, user);
  // automatically follow the feed for the creator
  try {
    const created = await createFeedFollow(user.id, feed.id);
    console.log(`${created.feed.name} followed by ${created.user.name}`);
  } catch (err) {
    // ignore follow failure (e.g., duplicate follow)
  }
}

export const handlerFollow: UserCommandHandler = async (cmdName: string, user: User, ...args: string[]): Promise<void> => {
  if (args.length !== 1) {
    throw new Error("follow command requires exactly one argument: url");
  }

  const [url] = args;

  const feed = await getFeedByUrl(url);
  if (!feed) {
    throw new Error(`Feed not found for url: ${url}`);
  }

  const created = await createFeedFollow(user.id, feed.id);
  console.log(`${created.feed.name} followed by ${created.user.name}`);
}

export const handlerFollowing: UserCommandHandler = async (cmdName: string, user: User, ...args: string[]): Promise<void> => {
  if (args.length !== 0) {
    throw new Error("following command does not take any arguments");
  }

  const results = await getFeedFollowsForUser(user.id);
  if (results.length === 0) {
    console.log("You are not following any feeds.");
    return;
  }

  console.log(`Feeds followed by ${user.name}:`);
  for (const r of results) {
    console.log(`- ${r.feed.name}`);
  }
}

export const handlerUnfollow: UserCommandHandler = async (cmdName: string, user: User, ...args: string[]): Promise<void> => {
  if (args.length !== 1) {
    throw new Error("unfollow command requires exactly one argument: url");
  }

  const [url] = args;

  const deletedFollow = await deleteFeedFollowByUserAndFeedUrl(user.id, url);
  console.log(`Feed unfollowed successfully`);
}

export async function handlerFeeds(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 0) {
    throw new Error("feeds command does not take any arguments");
  }

  const results = await getAllFeedsWithUsers();

  if (results.length === 0) {
    console.log("No feeds found in the database.");
    return;
  }

  console.log("All feeds:");
  for (const { feed, user } of results) {
    console.log(`* ${feed.name}`);
    console.log(`  URL: ${feed.url}`);
    console.log(`  Created by: ${user.name}`);
  }
}

export const handlerBrowse: UserCommandHandler = async (cmdName: string, user: User, ...args: string[]): Promise<void> => {
  let limit = 2;

  if (args.length > 0) {
    const parsedLimit = parseInt(args[0], 10);
    if (isNaN(parsedLimit) || parsedLimit < 1) {
      throw new Error("limit must be a positive integer");
    }
    limit = parsedLimit;
  }

  const results = await getPostsForUser(user.id, limit);

  if (results.length === 0) {
    console.log("No posts found. Follow some feeds and run the agg command to collect posts!");
    return;
  }

  console.log(`Latest ${results.length} posts for ${user.name}:`);
  for (const { post, feed } of results) {
    console.log(`\n* ${post.title}`);
    console.log(`  Feed: ${feed.name}`);
    console.log(`  URL: ${post.url}`);
    if (post.publishedAt) {
      console.log(`  Published: ${post.publishedAt.toISOString()}`);
    }
    if (post.description) {
      console.log(`  Description: ${post.description.substring(0, 100)}...`);
    }
  }
};


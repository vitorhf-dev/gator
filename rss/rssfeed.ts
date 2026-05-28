import { XMLParser } from "fast-xml-parser";

export type RSSFeedItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  title: string;
  link: string;
  description: string;
  items: RSSFeedItem[];
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  const response = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch feed: ${response.status} ${response.statusText}`);
  }

  const xmlText = await response.text();

  const parser = new XMLParser({ processEntities: false });
  const parsed = parser.parse(xmlText);

  const channel = parsed?.rss?.channel ?? parsed?.channel;
  if (!channel || typeof channel !== "object") {
    throw new Error("Feed does not contain a valid channel field");
  }

  const title = typeof channel.title === "string" ? channel.title.trim() : "";
  const link = typeof channel.link === "string" ? channel.link.trim() : "";
  const description = typeof channel.description === "string" ? channel.description.trim() : "";

  if (!title || !link || !description) {
    throw new Error("Feed channel is missing required metadata fields");
  }

  const rawItems = channel.item;
  let itemsArray: Array<Record<string, unknown>> = [];

  if (Array.isArray(rawItems)) {
    itemsArray = rawItems;
  } else if (rawItems && typeof rawItems === "object") {
    itemsArray = [rawItems as Record<string, unknown>];
  }

  const items: RSSFeedItem[] = itemsArray.reduce<RSSFeedItem[]>((result, item) => {
    if (!item || typeof item !== "object") {
      return result;
    }

    const itemTitle = typeof item.title === "string" ? item.title.trim() : "";
    const itemLink = typeof item.link === "string" ? item.link.trim() : "";
    const itemDescription = typeof item.description === "string" ? item.description.trim() : "";
    const itemPubDate = typeof item.pubDate === "string" ? item.pubDate.trim() : "";

    if (!itemTitle || !itemLink || !itemDescription || !itemPubDate) {
      return result;
    }

    return result.concat({
      title: itemTitle,
      link: itemLink,
      description: itemDescription,
      pubDate: itemPubDate,
    });
  }, []);

  return {
    title,
    link,
    description,
    items,
  };
}

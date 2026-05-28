# Blog Aggregator CLI

A small RSS feed aggregator CLI built with TypeScript, Drizzle ORM, and PostgreSQL.

## Requirements

- Node.js 20+ or compatible version
- PostgreSQL database
- `npm` or `npx` available
- A Git repository to track changes

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a PostgreSQL database and make sure it is reachable.

3. Configure the CLI by creating a config file at `~/.gatorconfig.json`:

```json
{
  "db_url": "postgres://postgres:postgres@localhost:5432/gator?sslmode=disable",
  "current_user_name": "yourusername"
}
```

4. Run Drizzle migrations if needed:

```bash
npx drizzle-kit push
```

## Running the CLI

Use the CLI via `npm start -- <command>` or `npx tsx ./src/index.ts <command>`.

Example:

```bash
npm start -- addfeed BootDev https://www.boot.dev/blog/index.xml
```

## Commands

- `register <username>` — create a new user
- `login <username>` — set the current user
- `addfeed <name> <url>` — add a new RSS feed and follow it
- `feeds` — list saved feeds
- `follow <url>` — follow an existing feed
- `following` — list feeds the current user follows
- `unfollow <url>` — stop following a feed
- `agg <duration>` — start the feed aggregation loop (e.g. `agg 1m`)
- `browse [limit]` — show the latest posts from feeds you follow (default limit is 2)

## Notes

- The aggregator stores posts in the database and updates `last_fetched_at` for feeds.
- Use `Ctrl+C` to stop the `agg` command cleanly.
- If you do not have a Git repo yet, initialize one and track changes:

```bash
git init
git add .
git commit -m "Initial blog aggregator CLI"
```

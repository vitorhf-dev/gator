import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './src/schema.js';
import fs from 'fs';

const sql = postgres('postgres://postgres:postgres@localhost:5432/gator?sslmode=disable');
const db = drizzle(sql, { schema });

async function main() {
  const out = { columns: null, sample: null, insertError: null };
  try {
    out.columns = await sql`SELECT column_name, is_nullable, data_type, column_default FROM information_schema.columns WHERE table_name='feeds' ORDER BY ordinal_position`;
  } catch (err) {
    out.columns = { error: String(err) };
  }
  try {
    out.sample = await sql`SELECT * FROM feeds LIMIT 1`;
  } catch (err) {
    out.sample = { error: String(err) };
  }
  try {
    await db.insert(schema.feeds).values({ name: 'DebugFeed', url: 'https://example.com/debug', userId: 'fc73b923-ab9f-4847-a66c-b3c5d201ba49' }).returning();
  } catch (err) {
    out.insertError = {
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    };
  }

  fs.writeFileSync('./tmp-debug-output.json', JSON.stringify(out, null, 2));
  await sql.end();
}

main().catch((err) => {
  fs.writeFileSync('./tmp-debug-output.json', JSON.stringify({ fatal: String(err), stack: err.stack }, null, 2));
});

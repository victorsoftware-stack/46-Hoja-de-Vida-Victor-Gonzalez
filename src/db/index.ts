import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type NeonDb = ReturnType<typeof drizzleNeon<typeof schema>>;
type PgDb = ReturnType<typeof drizzlePg<typeof schema>>;
export type AppDb = NeonDb | PgDb;

let _db: AppDb | null = null;
let _pool: Pool | null = null;

function isNeonHttpUrl(url: string): boolean {
  return url.includes("neon.tech") || process.env.USE_NEON_HTTP === "true";
}

export function getDb(): AppDb {
  if (_db) return _db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  if (isNeonHttpUrl(url)) {
    const sql = neon(url);
    _db = drizzleNeon(sql, { schema });
  } else {
    _pool = new Pool({
      connectionString: url,
      max: 5,
    });
    _db = drizzlePg(_pool, { schema });
  }

  return _db;
}

export async function closeDb(): Promise<void> {
  if (_pool) {
    await _pool.end();
    _pool = null;
  }
  _db = null;
}

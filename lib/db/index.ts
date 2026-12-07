import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { authRelations, relations } from "./schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Lets Vercel release idle connections before Fluid Compute functions suspend:
// https://vercel.com/guides/connection-pooling-with-functions
try {
  attachDatabasePool(pool);
} catch {
  // Ignore
}

export const db = drizzle({
  client: pool,
  // Main `defineRelations` first, then `defineRelationsPart`s.
  // https://orm.drizzle.team/docs/relations-v2#relations-parts
  relations: { ...relations, ...authRelations },
});

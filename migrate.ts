import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import * as pg from "pg";
const Pool = (pg as any).Pool as typeof pg.Pool;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

async function main() {
  console.log("Starting migration...");
  await migrate(db, { migrationsFolder: "./migrations" });
  console.log("Migration complete!");
  await pool.end();
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
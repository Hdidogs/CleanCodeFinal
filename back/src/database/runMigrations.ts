import { fileURLToPath } from "node:url";
import pg from "pg";
import { databaseUrl } from "./config.js";
import { migrate } from "./migrate.js";

const MIGRATIONS_DIRECTORY = fileURLToPath(
  new URL("../../migrations", import.meta.url),
);

const pool = new pg.Pool({ connectionString: databaseUrl() });

try {
  const applied = await migrate(pool, MIGRATIONS_DIRECTORY);
  console.log(`Migrations appliquées : ${applied.length}`);
} finally {
  await pool.end();
}

import { migrate } from "./migrate.js";
import { MIGRATIONS_DIRECTORY } from "./migrationsDirectory.js";
import { createPool } from "./pool.js";

const pool = createPool();

try {
  const applied = await migrate(pool, MIGRATIONS_DIRECTORY);
  console.log(`Migrations appliquées : ${applied.length}`);
} finally {
  await pool.end();
}

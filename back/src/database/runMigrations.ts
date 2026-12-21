import { fileURLToPath } from "node:url";
import { migrate } from "./migrate.js";
import { createPool } from "./pool.js";

const MIGRATIONS_DIRECTORY = fileURLToPath(
  new URL("../../migrations", import.meta.url),
);

const pool = createPool();

try {
  const applied = await migrate(pool, MIGRATIONS_DIRECTORY);
  console.log(`Migrations appliquées : ${applied.length}`);
} finally {
  await pool.end();
}

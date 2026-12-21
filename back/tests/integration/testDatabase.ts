import { fileURLToPath } from "node:url";
import pg from "pg";
import { migrate } from "../../src/database/migrate.js";

const DEFAULT_TEST_DATABASE_URL =
  "postgres://postgres:postgres@localhost:5433/code_review_test";

export const MIGRATIONS_DIRECTORY = fileURLToPath(
  new URL("../../migrations", import.meta.url),
);

export function createTestPool(): pg.Pool {
  return new pg.Pool({
    connectionString:
      process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL,
  });
}

export async function resetDatabase(pool: pg.Pool): Promise<void> {
  await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  await migrate(pool, MIGRATIONS_DIRECTORY);
}

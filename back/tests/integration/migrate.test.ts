import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { migrate } from "../../src/database/migrate.js";
import { MIGRATIONS_DIRECTORY } from "../../src/database/migrationsDirectory.js";
import { createTestPool } from "./testDatabase.js";

const pool = createTestPool();

async function columnsOf(table: string) {
  const result = await pool.query(
    "SELECT column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position",
    [table],
  );
  return result.rows;
}

async function primaryKeyOf(table: string): Promise<string[]> {
  const result = await pool.query<{ column_name: string }>(
    "SELECT kcu.column_name FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name WHERE tc.table_name = $1 AND tc.constraint_type = 'PRIMARY KEY' ORDER BY kcu.ordinal_position",
    [table],
  );
  return result.rows.map((row) => row.column_name);
}

describe("migrate", () => {
  beforeEach(async () => {
    await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  });

  afterAll(async () => {
    await pool.end();
  });

  it("applies pending migrations once", async () => {
    expect(await migrate(pool, MIGRATIONS_DIRECTORY)).toEqual([
      "001_initial_schema.sql",
    ]);
    expect(await migrate(pool, MIGRATIONS_DIRECTORY)).toEqual([]);
  });

  it("creates the cards table", async () => {
    await migrate(pool, MIGRATIONS_DIRECTORY);

    expect(await columnsOf("cards")).toEqual([
      {
        column_name: "id",
        data_type: "uuid",
        is_nullable: "NO",
        column_default: null,
      },
      {
        column_name: "module",
        data_type: "character varying",
        is_nullable: "NO",
        column_default: null,
      },
      {
        column_name: "metric",
        data_type: "character varying",
        is_nullable: "NO",
        column_default: null,
      },
      {
        column_name: "threshold",
        data_type: "double precision",
        is_nullable: "NO",
        column_default: null,
      },
      {
        column_name: "level",
        data_type: "character varying",
        is_nullable: "NO",
        column_default: null,
      },
      {
        column_name: "last_review_date",
        data_type: "date",
        is_nullable: "YES",
        column_default: null,
      },
      {
        column_name: "tags",
        data_type: "jsonb",
        is_nullable: "NO",
        column_default: "'[]'::jsonb",
      },
    ]);
    expect(await primaryKeyOf("cards")).toEqual(["id"]);
  });

  it("creates review_sessions with a unique session date", async () => {
    await migrate(pool, MIGRATIONS_DIRECTORY);
    await pool.query(
      "INSERT INTO review_sessions (id, session_date) VALUES (gen_random_uuid(), '2026-12-21')",
    );

    await expect(
      pool.query(
        "INSERT INTO review_sessions (id, session_date) VALUES (gen_random_uuid(), '2026-12-21')",
      ),
    ).rejects.toMatchObject({ code: "23505" });
    expect(await primaryKeyOf("review_sessions")).toEqual(["id"]);
  });

  it("creates review_session_cards with composite key and foreign keys", async () => {
    await migrate(pool, MIGRATIONS_DIRECTORY);

    expect(await primaryKeyOf("review_session_cards")).toEqual([
      "session_id",
      "card_id",
    ]);
    await expect(
      pool.query(
        "INSERT INTO review_session_cards (session_id, card_id) VALUES (gen_random_uuid(), gen_random_uuid())",
      ),
    ).rejects.toMatchObject({ code: "23503" });
  });

  it("defaults reviewed to false", async () => {
    await migrate(pool, MIGRATIONS_DIRECTORY);
    await pool.query(
      "INSERT INTO cards (id, module, metric, threshold, level) VALUES ('3f2b8a1e-9c4d-4e5f-8a6b-7c8d9e0f1a2b', 'src/a.ts', 'TEST_COVERAGE', 80, 'LEVEL_1')",
    );
    await pool.query(
      "INSERT INTO review_sessions (id, session_date) VALUES ('11111111-1111-4111-8111-111111111111', '2026-12-21')",
    );
    await pool.query(
      "INSERT INTO review_session_cards (session_id, card_id) VALUES ('11111111-1111-4111-8111-111111111111', '3f2b8a1e-9c4d-4e5f-8a6b-7c8d9e0f1a2b')",
    );

    const result = await pool.query(
      "SELECT reviewed FROM review_session_cards",
    );

    expect(result.rows).toEqual([{ reviewed: false }]);
  });
});

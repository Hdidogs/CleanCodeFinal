import type { Pool } from "pg";
import { Card } from "../domain/card/Card.js";
import type { Level } from "../domain/card/Level.js";
import type { CardRepository } from "./CardRepository.js";

interface CardRow {
  readonly id: string;
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly level: Level;
  readonly last_review_date: string | null;
  readonly tags: string[];
}

const SELECT_CARDS = `SELECT id, module, metric, threshold, level,
  to_char(last_review_date, 'YYYY-MM-DD') AS last_review_date, tags
  FROM cards`;

export class PostgresCardRepository implements CardRepository {
  constructor(private readonly pool: Pool) {}

  async save(card: Card): Promise<void> {
    await this.pool.query(
      `INSERT INTO cards (id, module, metric, threshold, level, last_review_date, tags)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         module = EXCLUDED.module,
         metric = EXCLUDED.metric,
         threshold = EXCLUDED.threshold,
         level = EXCLUDED.level,
         last_review_date = EXCLUDED.last_review_date,
         tags = EXCLUDED.tags`,
      [
        card.id,
        card.module.value,
        card.metric.code,
        card.threshold.value,
        card.level,
        card.lastReviewDate,
        JSON.stringify(card.tags.values),
      ],
    );
  }

  async findByOwner(ownerId: string): Promise<Card[]> {
    const result = await this.pool.query<CardRow>(
      `${SELECT_CARDS} ORDER BY module, id`,
    );
    return result.rows.map((row) => toCard(row, ownerId));
  }

  async findById(ownerId: string, id: string): Promise<Card | undefined> {
    const result = await this.pool.query<CardRow>(
      `${SELECT_CARDS} WHERE id = $1`,
      [id],
    );
    const [row] = result.rows;
    return row === undefined ? undefined : toCard(row, ownerId);
  }
}

function toCard(row: CardRow, ownerId: string): Card {
  return Card.restore({
    id: row.id,
    ownerId,
    module: row.module,
    metricCode: row.metric,
    threshold: row.threshold,
    tags: row.tags,
    level: row.level,
    lastReviewDate: row.last_review_date,
  });
}

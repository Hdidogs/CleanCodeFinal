import type { Pool } from "pg";
import { ReviewSession } from "../domain/review/ReviewSession.js";
import type { ReviewSessionRepository } from "./ReviewSessionRepository.js";

interface SessionRow {
  readonly id: string;
  readonly session_date: string;
}

interface EntryRow {
  readonly card_id: string;
  readonly reviewed: boolean;
}

export class PostgresReviewSessionRepository implements ReviewSessionRepository {
  constructor(private readonly pool: Pool) {}

  async existsForDate(date: string): Promise<boolean> {
    const result = await this.pool.query(
      "SELECT 1 FROM review_sessions WHERE session_date = $1",
      [date],
    );
    return result.rowCount !== null && result.rowCount > 0;
  }

  async findLatest(): Promise<ReviewSession | null> {
    return this.findOne(
      `SELECT id, to_char(session_date, 'YYYY-MM-DD') AS session_date
       FROM review_sessions ORDER BY session_date DESC LIMIT 1`,
      [],
    );
  }

  async findLatestBefore(date: string): Promise<ReviewSession | null> {
    return this.findOne(
      `SELECT id, to_char(session_date, 'YYYY-MM-DD') AS session_date
       FROM review_sessions WHERE session_date < $1
       ORDER BY session_date DESC LIMIT 1`,
      [date],
    );
  }

  async create(session: ReviewSession): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "INSERT INTO review_sessions (id, session_date) VALUES ($1, $2)",
        [session.id, session.date],
      );
      for (const entry of session.entries) {
        await client.query(
          "INSERT INTO review_session_cards (session_id, card_id, reviewed) VALUES ($1, $2, $3)",
          [session.id, entry.cardId, entry.reviewed],
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async markReviewed(sessionId: string, cardId: string): Promise<void> {
    await this.pool.query(
      "UPDATE review_session_cards SET reviewed = TRUE WHERE session_id = $1 AND card_id = $2",
      [sessionId, cardId],
    );
  }

  private async findOne(
    sql: string,
    parameters: unknown[],
  ): Promise<ReviewSession | null> {
    const [row] = (await this.pool.query<SessionRow>(sql, parameters)).rows;
    if (row === undefined) {
      return null;
    }
    const entries = await this.pool.query<EntryRow>(
      "SELECT card_id, reviewed FROM review_session_cards WHERE session_id = $1 ORDER BY card_id",
      [row.id],
    );
    return new ReviewSession(
      row.id,
      row.session_date,
      entries.rows.map((entry) => ({
        cardId: entry.card_id,
        reviewed: entry.reviewed,
      })),
    );
  }
}

import type { ReviewSession } from "../domain/review/ReviewSession.js";
import type { ReviewSessionRepository } from "./ReviewSessionRepository.js";

export class InMemoryReviewSessionRepository implements ReviewSessionRepository {
  private sessions: ReviewSession[] = [];

  async existsForDate(date: string): Promise<boolean> {
    return this.sessions.some((session) => session.date === date);
  }

  async findLatest(): Promise<ReviewSession | null> {
    return this.latestOf(this.sessions);
  }

  async findLatestBefore(date: string): Promise<ReviewSession | null> {
    return this.latestOf(
      this.sessions.filter((session) => session.date < date),
    );
  }

  async create(session: ReviewSession): Promise<void> {
    this.sessions.push(session);
  }

  async markReviewed(sessionId: string, cardId: string): Promise<void> {
    this.sessions = this.sessions.map((session) =>
      session.id === sessionId ? session.markReviewed(cardId) : session,
    );
  }

  private latestOf(sessions: readonly ReviewSession[]): ReviewSession | null {
    return (
      [...sessions].sort((first, second) =>
        second.date.localeCompare(first.date),
      )[0] ?? null
    );
  }
}

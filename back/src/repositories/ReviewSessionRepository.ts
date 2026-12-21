import type { ReviewSession } from "../domain/review/ReviewSession.js";

export interface ReviewSessionRepository {
  existsForDate(date: string): Promise<boolean>;
  findLatest(): Promise<ReviewSession | null>;
  findLatestBefore(date: string): Promise<ReviewSession | null>;
  create(session: ReviewSession): Promise<void>;
  markReviewed(sessionId: string, cardId: string): Promise<void>;
}

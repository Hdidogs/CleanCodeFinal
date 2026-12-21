import { apiClient } from "./client";
import type {
  Evaluation,
  Metric,
  ReviewOutcome,
  ReviewRequest,
  ReviewSession,
} from "./types";

export function getMetrics(): Promise<Metric[]> {
  return apiClient.get<Metric[]>("/metrics");
}

export function startReviewSession(): Promise<ReviewSession> {
  return apiClient.post<ReviewSession>("/review-sessions");
}

export function evaluateMeasure(
  cardId: string,
  measuredValue: number,
): Promise<Evaluation> {
  return apiClient.post<Evaluation>(`/cards/${cardId}/evaluation`, {
    measuredValue,
  });
}

export function reviewCard(
  cardId: string,
  review: ReviewRequest,
): Promise<ReviewOutcome> {
  return apiClient.patch<ReviewOutcome>(`/cards/${cardId}/review`, review);
}

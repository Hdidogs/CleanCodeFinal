import { apiClient } from "./client";
import type { Card, CardUserData } from "./types";

export function listCards(tags: readonly string[] = []): Promise<Card[]> {
  const query = new URLSearchParams(
    tags.map((tag) => ["tags", tag]),
  ).toString();
  return apiClient.get<Card[]>(query === "" ? "/cards" : `/cards?${query}`);
}

export function createCard(card: CardUserData): Promise<Card> {
  return apiClient.post<Card>("/cards", card);
}

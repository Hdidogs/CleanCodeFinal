import type { Level } from "../card/Level.js";
import { daysBetween } from "./calendar.js";

export const REVIEW_INTERVAL_DAYS: Readonly<
  Record<Exclude<Level, "STABILIZED">, number>
> = {
  LEVEL_1: 1,
  LEVEL_2: 2,
  LEVEL_3: 3,
  LEVEL_4: 5,
  LEVEL_5: 8,
  LEVEL_6: 13,
};

export function isEligible(
  level: Level,
  lastReviewDate: string | null,
  sessionDate: string,
): boolean {
  if (level === "STABILIZED") {
    return false;
  }
  if (lastReviewDate === null) {
    return true;
  }
  return (
    daysBetween(lastReviewDate, sessionDate) >= REVIEW_INTERVAL_DAYS[level]
  );
}

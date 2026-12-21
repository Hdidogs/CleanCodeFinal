import { Card } from "../../../src/domain/card/Card.js";
import type { Level } from "../../../src/domain/card/Level.js";

export const OWNER = "anonymous";

export function complexityCard(
  id: string,
  level: Level = "LEVEL_1",
  lastReviewDate: string | null = null,
): Card {
  return Card.restore({
    id,
    ownerId: OWNER,
    module: `src/${id}.ts`,
    metricCode: "CYCLOMATIC_COMPLEXITY",
    threshold: 10,
    tags: [],
    level,
    lastReviewDate,
  });
}
